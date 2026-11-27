import { UNSAFE_PATH_SEGMENTS } from "../core/path.js";
import { resolveRef } from "../core/model/expr.js";
import { parseNumberInput } from "../core/number.js";
import { FORM_TRUE } from "../core/form-data.js";
import { FIELD_LEAF_KINDS, FIELD_VALUE_KINDS } from "../core/value-types.js";
//#region src/server/decode.ts
/** Why {@link decodeFormData} dropped a posted key. Canonical list. */
const DECODE_DROP_REASONS = [
	"unsafe-key",
	"index-too-large",
	"too-deep",
	"too-many-keys",
	"unknown-key"
];
/** Default cap on an array index in a posted key. */
const DEFAULT_MAX_INDEX = 1e3;
/** Default cap on the number of segments in a posted key. */
const DEFAULT_MAX_DEPTH = 32;
/** Default cap on the number of posted entries read. */
const DEFAULT_MAX_KEYS = 1e4;
/** A posted key starting with this is reserved (`$intent`, React's `$ACTION_*` fields), never a value. */
const RESERVED_KEY_PREFIX = "$";
/** Segments that would reach an object's prototype chain (shared with every other trust boundary). */
const UNSAFE_SEGMENTS = UNSAFE_PATH_SEGMENTS;
/** Texts a boolean field reads as `true` (a checkbox posts `"on"` by default, our hidden inputs `"true"`). */
const TRUE_TEXTS = /* @__PURE__ */ new Set([
	FORM_TRUE,
	"on",
	"1",
	"yes"
]);
/** The "append" segment of `items[].qty`: resolved to a concrete index while building. */
const APPEND = /* @__PURE__ */ Symbol("append");
/**
* Split a posted key into segments: `a.b`, `a[0]`, `a['k']`, `a["k"]`, `a[]`.
* Numeric segments become numbers. Returns null for a malformed key.
*/
function parseKey(key) {
	const segs = [];
	const re = /([^.[\]]+)|\[(?:(['"])(.*?)\2|(\d*)|([^\]'"]+))\]|(\.)/gy;
	let m;
	let last = 0;
	while ((m = re.exec(key)) !== null) {
		if (m[0] === "") break;
		last = re.lastIndex;
		if (m[6] !== void 0) continue;
		const raw = m[1] ?? m[3] ?? m[5];
		if (raw !== void 0) segs.push(/^\d+$/.test(raw) ? Number(raw) : raw);
		else if (m[4] !== void 0) segs.push(m[4] === "" ? APPEND : Number(m[4]));
	}
	return last === key.length && segs.length > 0 ? segs : null;
}
const isObj = (x) => typeof x === "object" && x !== null && !Array.isArray(x) && !isBlobLike(x);
const isBlobLike = (x) => typeof Blob !== "undefined" && x instanceof Blob;
/**
* Resolve `[]` (append) segments against the tree built so far: `rows[].x`
* targets the last row unless it already has `x`, then a new row.
*/
function concretize(root, segs) {
	const out = [];
	let cur = root;
	for (let i = 0; i < segs.length; i++) {
		const s = segs[i];
		if (s !== APPEND) {
			out.push(s);
			cur = Array.isArray(cur) ? cur[Number(s)] : isObj(cur) ? cur[String(s)] : void 0;
			continue;
		}
		const arr = Array.isArray(cur) ? cur : [];
		const next = segs[i + 1];
		let idx = arr.length;
		if (arr.length > 0 && next !== void 0 && next !== APPEND) {
			const lastRow = arr[arr.length - 1];
			if (isObj(lastRow) && !(String(next) in lastRow)) idx = arr.length - 1;
		}
		out.push(idx);
		cur = arr[idx];
	}
	return out;
}
/** Set `value` at `path`, creating arrays for numeric segments; a second value at the same leaf turns it into a list. */
function place(root, path, value, asList) {
	let cur = root;
	for (let i = 0; i < path.length - 1; i++) {
		const seg = path[i];
		const nextIsIndex = typeof path[i + 1] === "number";
		const existing = Array.isArray(cur) ? cur[Number(seg)] : cur[String(seg)];
		let child;
		if (Array.isArray(existing) || isObj(existing)) child = existing;
		else {
			child = nextIsIndex ? [] : {};
			if (Array.isArray(cur)) cur[Number(seg)] = child;
			else cur[String(seg)] = child;
		}
		cur = child;
	}
	const leaf = path[path.length - 1];
	const prev = Array.isArray(cur) ? cur[Number(leaf)] : cur[String(leaf)];
	const has = Array.isArray(cur) ? Number(leaf) < cur.length && prev !== void 0 : Object.hasOwn(cur, String(leaf));
	let next = value;
	if (asList) next = Array.isArray(prev) ? [...prev, value] : [value];
	else if (has && prev !== void 0 && !Array.isArray(prev) && !isObj(prev)) next = [prev, value];
	else if (has && Array.isArray(prev)) next = [...prev, value];
	if (Array.isArray(cur)) cur[Number(leaf)] = next;
	else cur[String(leaf)] = next;
}
const segsOf = (p) => p === "" ? [] : p.split(".");
/** Does `key` start with the dot path `prefix`? */
function startsWith(key, prefix) {
	if (prefix.length > key.length) return false;
	for (let i = 0; i < prefix.length; i++) if (String(key[i]) !== prefix[i]) return false;
	return true;
}
/**
* Find the node a concrete key belongs to, walking the definition the way the
* runtime does (groups and array rows open scopes; variants, steps, sections
* and `use` templates contribute every child — activity is decided later by
* the store, which may clear the value). First match wins.
*/
function lookup(def, key) {
	let expansions = 0;
	const visit = (nodes, scopes) => {
		for (const node of nodes) {
			const hit = visitNode(node, scopes);
			if (hit) return hit;
		}
	};
	const visitNode = (node, scopes) => {
		switch (node.kind) {
			case "field": {
				const p = segsOf(resolveRef(node.name, scopes));
				return startsWith(key, p) ? {
					node,
					rest: key.slice(p.length)
				} : void 0;
			}
			case "group": {
				const path = resolveRef(node.name, scopes);
				return startsWith(key, segsOf(path)) ? visit(node.children, [...scopes, path]) : void 0;
			}
			case "array": {
				const path = resolveRef(node.name, scopes);
				const p = segsOf(path);
				if (!startsWith(key, p)) return void 0;
				const idx = key[p.length];
				if (typeof idx !== "number") return void 0;
				if (key.length === p.length + 1) return {
					node,
					rest: [idx]
				};
				return visit(node.children, [...scopes, `${path}.${idx}`]);
			}
			case "variant": return visit([...node.cases.flatMap((c) => c.children), ...node.default ?? []], scopes);
			case "scope":
			case "section": return visit(node.children, scopes);
			case "step": return visit(node.children, node.scope === void 0 ? scopes : [...scopes, resolveRef(node.scope, scopes)]);
			case "use":
				if (++expansions > 64) return void 0;
				return visit(def.templates?.[node.template] ?? [], scopes);
			case "display": return;
			case "composite": return;
		}
	};
	return visit(def.fields, []);
}
/** Kind of the value at `match` (the whole field, or a leaf inside a composite). */
function kindOf(match, kinds) {
	if (match.node.kind === "array") return "unknown";
	const whole = kinds[match.node.type] ?? "string";
	if (match.rest.length === 0) return whole;
	const leaf = match.rest.findLast((s) => typeof s === "string");
	if (leaf === void 0) return whole === "array" ? "string" : "unknown";
	return FIELD_LEAF_KINDS[match.node.type]?.[leaf] ?? "string";
}
/** Coerce one posted text to `kind`. Blobs pass through untouched. */
function coerce(raw, kind, node) {
	if (typeof raw !== "string") return raw;
	switch (kind) {
		case "number": return parseNumberInput(raw, node.kind === "field" && node.emptyPolicy === "null" ? "null" : "undefined");
		case "boolean": return TRUE_TEXTS.has(raw.trim().toLowerCase());
		default: return raw;
	}
}
/**
* After decoding: a boolean field whose key is absent is `false` (an unchecked
* checkbox posts nothing) and a list field is `[]` — for every field the
* definition places at a concrete path (array rows as posted).
*/
function fillAbsent(def, values, kinds, maxDepth) {
	let expansions = 0;
	const visit = (nodes, scopes) => {
		for (const node of nodes) switch (node.kind) {
			case "field": {
				const path = resolveRef(node.name, scopes);
				const segs = segsOf(path);
				if (segs.length > maxDepth || getAt(values, segs) !== void 0) break;
				const kind = kinds[node.type] ?? "string";
				if (kind === "boolean") setAt(values, segs, false);
				else if (kind === "array") setAt(values, segs, []);
				break;
			}
			case "group": {
				const path = resolveRef(node.name, scopes);
				if (segsOf(path).length <= maxDepth) visit(node.children, [...scopes, path]);
				break;
			}
			case "array": {
				const path = resolveRef(node.name, scopes);
				const rows = getAt(values, segsOf(path));
				if (Array.isArray(rows)) rows.forEach((_, i) => visit(node.children, [...scopes, `${path}.${i}`]));
				break;
			}
			case "variant":
				visit([...node.cases.flatMap((c) => c.children), ...node.default ?? []], scopes);
				break;
			case "scope":
			case "section":
				visit(node.children, scopes);
				break;
			case "step":
				visit(node.children, node.scope === void 0 ? scopes : [...scopes, resolveRef(node.scope, scopes)]);
				break;
			case "use": if (++expansions <= 64) visit(def.templates?.[node.template] ?? [], scopes);
		}
	};
	visit(def.fields, []);
}
function getAt(root, segs) {
	let cur = root;
	for (const s of segs) cur = Array.isArray(cur) ? cur[Number(s)] : isObj(cur) ? cur[s] : void 0;
	return cur;
}
/** Set a value under string segments (only reached for paths the definition declares, so no unsafe keys). */
function setAt(root, segs, value) {
	place(root, segs.map((s) => /^\d+$/.test(s) ? Number(s) : s), value, false);
}
/**
* Decode a posted `FormData` into the nested value a form holds.
*
* - Paths: `items.0.qty`, `items[0].qty`, `items[].qty` (append order), `m['k']`.
* - Without a definition every value stays a string (files stay `File`s); a
*   repeated key becomes a list.
* - With a definition each leaf is coerced by its node's widget type (numbers,
*   booleans — absent → `false`, lists — absent → `[]`), and keys the
*   definition does not declare are dropped.
* - Reserved keys (`$intent`, `$ACTION_*`) are skipped; read `$intent` with `formIntent`.
*/
function decodeFormData(formData, def, opts = {}) {
	const maxIndex = opts.maxIndex ?? 1e3;
	const maxDepth = opts.maxDepth ?? 32;
	const maxKeys = opts.maxKeys ?? 1e4;
	const kinds = opts.valueTypes ? {
		...FIELD_VALUE_KINDS,
		...opts.valueTypes
	} : FIELD_VALUE_KINDS;
	const drop = (key, reason) => opts.onDrop?.(key, reason);
	const out = {};
	let read = 0;
	for (const [key, raw] of formData.entries()) {
		if (key.startsWith("$")) continue;
		if (++read > maxKeys) {
			drop(key, "too-many-keys");
			continue;
		}
		const segs = parseKey(key);
		if (segs === null || segs.some((s) => typeof s === "string" && UNSAFE_SEGMENTS.has(s))) {
			drop(key, "unsafe-key");
			continue;
		}
		if (segs.length > maxDepth) {
			drop(key, "too-deep");
			continue;
		}
		if (segs.some((s) => typeof s === "number" && s > maxIndex)) {
			drop(key, "index-too-large");
			continue;
		}
		const path = concretize(out, segs);
		if (path.some((s) => typeof s === "number" && s > maxIndex)) {
			drop(key, "index-too-large");
			continue;
		}
		if (!def) {
			place(out, path, raw, false);
			continue;
		}
		const match = lookup(def, path);
		if (!match) {
			drop(key, "unknown-key");
			continue;
		}
		const kind = kindOf(match, kinds);
		const asList = kind === "array" && match.rest.length === 0;
		place(out, path, coerce(raw, asList ? "string" : kind, match.node), asList);
	}
	if (def) fillAbsent(def, out, kinds, maxDepth);
	return out;
}
//#endregion
export { DECODE_DROP_REASONS, DEFAULT_MAX_DEPTH, DEFAULT_MAX_INDEX, DEFAULT_MAX_KEYS, RESERVED_KEY_PREFIX, TRUE_TEXTS, decodeFormData };
