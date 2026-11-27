//#region src/core/key-value.ts
/**
* A counter-backed id factory. The counter lives in the returned closure, not
* in the module, so two editors (or a server and a client render) never share
* a sequence.
*/
function createRowIdFactory(prefix = "kv") {
	let next = 0;
	return () => `${prefix}-${++next}`;
}
/** The default emptiness rule: an empty string, null or undefined. */
function isEmptyValue(value) {
	return value === "" || value === null || value === void 0;
}
/** Gives every pair a fresh id. */
function toRows(pairs, nextId) {
	return pairs.map((p) => ({
		id: nextId(),
		key: p.key,
		value: p.value
	}));
}
/**
* Re-ids `pairs` against the rows already on screen: the row at the same index
* keeps its id, so an external reset that only edits text does not remount
* every input (and lose focus). New indexes get fresh ids.
*/
function reconcileRows(rows, pairs, nextId) {
	return pairs.map((p, i) => ({
		id: rows[i]?.id ?? nextId(),
		key: p.key,
		value: p.value
	}));
}
/** True when the row has a blank key and an empty value. */
function isEmptyRow(row, isEmpty = isEmptyValue) {
	return row.key.trim() === "" && isEmpty(row.value);
}
/** The pairs the app sees: ids dropped and (by default) empty rows trimmed. */
function toPairs(rows, rules = {}) {
	return (rules.trimEmpty ?? true ? rows.filter((r) => !isEmptyRow(r, rules.isEmpty)) : rows).map((r) => ({
		key: r.key,
		value: r.value
	}));
}
/** Pair-list equality by key and value (`Object.is` on values). */
function pairsEqual(a, b) {
	return a.length === b.length && a.every((p, i) => p.key === b[i]?.key && Object.is(p.value, b[i]?.value));
}
/** Inserts `row` at `index` (default the end; clamped). */
function addRow(rows, row, index = rows.length) {
	const at = Math.max(0, Math.min(index, rows.length));
	return [
		...rows.slice(0, at),
		row,
		...rows.slice(at)
	];
}
/** Inserts several rows at `index` (default the end; clamped). */
function insertRows(rows, added, index = rows.length) {
	const at = Math.max(0, Math.min(index, rows.length));
	return [
		...rows.slice(0, at),
		...added,
		...rows.slice(at)
	];
}
/** Removes the row with `id`; unknown ids leave the list as it was (same reference). */
function removeRow(rows, id) {
	return rows.some((r) => r.id === id) ? rows.filter((r) => r.id !== id) : rows;
}
/** Patches the key and/or value of the row with `id`; the id never changes. */
function updateRow(rows, id, patch) {
	return rows.some((r) => r.id === id) ? rows.map((r) => r.id === id ? {
		...r,
		...patch,
		id: r.id
	} : r) : rows;
}
/** Moves the row at `from` to `to` (both clamped); out-of-range `from` is a no-op. */
function moveRow(rows, from, to) {
	if (from < 0 || from >= rows.length) return rows;
	const target = Math.max(0, Math.min(to, rows.length - 1));
	if (target === from) return rows;
	const next = [...rows];
	const [moved] = next.splice(from, 1);
	if (moved !== void 0) next.splice(target, 0, moved);
	return next;
}
/**
* Ids of every row whose (non-blank, trimmed) key appears more than once. All
* occurrences are flagged, not only the later ones, so the user sees both
* sides of the clash.
*/
function duplicateKeyIds(rows, rules = {}) {
	const norm = (key) => {
		const k = key.trim();
		return rules.caseSensitive ?? true ? k : k.toLowerCase();
	};
	const byKey = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const k = norm(row.key);
		if (k === "") continue;
		byKey.set(k, [...byKey.get(k) ?? [], row.id]);
	}
	const out = /* @__PURE__ */ new Set();
	for (const ids of byKey.values()) if (ids.length > 1) for (const id of ids) out.add(id);
	return out;
}
/** The leading keyword some `.env` files carry (`export FOO=bar`, shell-sourceable). */
const EXPORT_PREFIX = /^export\s+/;
/** Escapes understood inside a double-quoted `.env` value. */
const DOUBLE_QUOTE_ESCAPES = {
	n: "\n",
	r: "\r",
	t: "	",
	"\"": "\"",
	"\\": "\\"
};
/** Reads a double-quoted value starting after the opening quote; returns the text and where the closing quote is (or -1). */
function readDoubleQuoted(text, start) {
	let value = "";
	for (let i = start; i < text.length; i++) {
		const ch = text[i];
		if (ch === "\"") return {
			value,
			end: i
		};
		if (ch === "\\" && i + 1 < text.length) {
			const next = text[i + 1] ?? "";
			value += DOUBLE_QUOTE_ESCAPES[next] ?? `\\${next}`;
			i++;
		} else value += ch;
	}
	return {
		value,
		end: -1
	};
}
/**
* Parses `.env` text into pairs, in order. Blank lines and `#` comments are
* skipped, `export ` is dropped, the key is everything before the first `=`
* (trimmed). Values: `"double"` (escapes `\n \t \r \" \\`, may span lines),
* `'single'` (literal) or bare (trimmed, a ` #` starts a comment). Lines with
* no `=` or a blank key are ignored. Repeated keys are all kept, so the editor
* can show the clash instead of silently dropping one.
*/
function parseEnv(text) {
	const out = [];
	const lines = text.replace(/\r\n?/g, "\n").split("\n");
	for (let i = 0; i < lines.length; i++) {
		const line = (lines[i] ?? "").trim();
		if (line === "" || line.startsWith("#")) continue;
		const body = line.replace(EXPORT_PREFIX, "");
		const eq = body.indexOf("=");
		if (eq <= 0) continue;
		const key = body.slice(0, eq).trim();
		if (key === "") continue;
		const raw = body.slice(eq + 1).trimStart();
		if (raw.startsWith("\"")) {
			let rest = raw.slice(1);
			let read = readDoubleQuoted(rest, 0);
			while (read.end === -1 && i + 1 < lines.length) {
				i++;
				rest += `\n${lines[i] ?? ""}`;
				read = readDoubleQuoted(rest, 0);
			}
			out.push({
				key,
				value: read.value
			});
		} else if (raw.startsWith("'")) {
			const close = raw.indexOf("'", 1);
			out.push({
				key,
				value: close === -1 ? raw.slice(1) : raw.slice(1, close)
			});
		} else {
			const hash = raw.search(/\s#/);
			out.push({
				key,
				value: (hash === -1 ? raw : raw.slice(0, hash)).trim()
			});
		}
	}
	return out;
}
/** A value needs quotes when it has whitespace at an edge, a newline, a quote, a `#` or a backslash. */
function needsQuotes(value) {
	return value !== value.trim() || /[\n\r\t"'#\\]/.test(value) || /\s/.test(value);
}
/** One `.env` line for a pair; values that need it are double-quoted with escapes. */
function serializeEnvLine(pair) {
	if (!needsQuotes(pair.value)) return `${pair.key}=${pair.value}`;
	const escaped = pair.value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"").replace(/\n/g, "\\n").replace(/\r/g, "\\r").replace(/\t/g, "\\t");
	return `${pair.key}="${escaped}"`;
}
/** `.env` text for the pairs, one line each, in order; `parseEnv` reads it back to the same pairs. */
function serializeEnv(pairs) {
	return pairs.map(serializeEnvLine).join("\n");
}
/**
* True when pasted text should split into rows instead of landing in one key
* input: it has a line break, or it is a single `KEY=value` line.
*/
function looksLikeEnv(text) {
	return /[\r\n]/.test(text.trim()) || /^\s*(?:export\s+)?[^=\s#][^=]*=/.test(text);
}
/** Pairs from an object, in its key order. */
function pairsFromObject(object) {
	return Object.entries(object).map(([key, value]) => ({
		key,
		value
	}));
}
/**
* An object from pairs; blank keys are skipped and, for repeated keys, the
* last one wins. `Object.fromEntries` defines own properties, so a key such as
* `__proto__` is stored as data rather than replacing the prototype.
*/
function pairsToObject(pairs) {
	return Object.fromEntries(pairs.filter((p) => p.key.trim() !== "").map((p) => [p.key, p.value]));
}
//#endregion
export { addRow, createRowIdFactory, duplicateKeyIds, insertRows, isEmptyRow, isEmptyValue, looksLikeEnv, moveRow, pairsEqual, pairsFromObject, pairsToObject, parseEnv, reconcileRows, removeRow, serializeEnv, serializeEnvLine, toPairs, toRows, updateRow };
