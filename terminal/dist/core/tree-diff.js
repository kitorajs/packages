import { diffLines, myersDiff } from "./diff.js";
//#region src/core/tree-diff.ts
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
/** Narrows an `unknown` (e.g. `JSON.parse` output) to a {@link TreeDiffValue}; functions/undefined become null. */
function toTreeDiffValue(value) {
	if (value === null || typeof value === "boolean" || typeof value === "number" || typeof value === "string") return value;
	if (Array.isArray(value)) return value.map(toTreeDiffValue);
	if (isRecord(value)) {
		const out = {};
		for (const [k, v] of Object.entries(value)) out[k] = toTreeDiffValue(v);
		return out;
	}
	return null;
}
/** Default parser: `JSON.parse`. */
const jsonTreeParser = {
	name: "json",
	parse: (text) => toTreeDiffValue(JSON.parse(text))
};
/** Strips a `#` comment that starts at a line start or after whitespace, outside quotes. */
function stripYamlComment(line) {
	let quote = "";
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (quote) {
			if (ch === quote) quote = "";
			continue;
		}
		if (ch === "\"" || ch === "'") quote = ch;
		else if (ch === "#" && (i === 0 || /\s/.test(line[i - 1]))) return line.slice(0, i);
	}
	return line;
}
/** Splits `key: rest` (key may be quoted), or returns null when the text is not a mapping entry. */
function splitYamlKey(text) {
	let i = 0;
	let key = "";
	if (text[0] === "\"" || text[0] === "'") {
		const q = text[0];
		let j = 1;
		while (j < text.length && text[j] !== q) j++;
		const parsed = parseYamlScalar(text.slice(0, j + 1));
		key = typeof parsed === "string" ? parsed : String(parsed);
		i = j + 1;
		while (text[i] === " ") i++;
		if (text[i] !== ":") return null;
	} else {
		for (; i < text.length; i++) if (text[i] === ":" && (i + 1 === text.length || text[i + 1] === " ")) break;
		if (i >= text.length) return null;
		key = text.slice(0, i).trim();
		if (key === "" || key.startsWith("[") || key.startsWith("{")) return null;
	}
	return {
		key,
		rest: text.slice(i + 1).trim()
	};
}
function unescapeDoubleQuoted(body) {
	return body.replace(/\\(["\\/bfnrt]|u[0-9a-fA-F]{4})/g, (_, esc) => {
		switch (esc[0]) {
			case "n": return "\n";
			case "t": return "	";
			case "r": return "\r";
			case "b": return "\b";
			case "f": return "\f";
			case "u": return String.fromCharCode(Number.parseInt(esc.slice(1), 16));
			default: return esc;
		}
	});
}
function splitFlowItems(body) {
	const items = [];
	let quote = "";
	let start = 0;
	for (let i = 0; i < body.length; i++) {
		const ch = body[i];
		if (quote) {
			if (ch === quote) quote = "";
		} else if (ch === "\"" || ch === "'") quote = ch;
		else if (ch === ",") {
			items.push(body.slice(start, i).trim());
			start = i + 1;
		}
	}
	const last = body.slice(start).trim();
	if (last !== "" || items.length) items.push(last);
	return items.filter((s) => s !== "");
}
function parseYamlScalar(raw) {
	const text = raw.trim();
	if (text === "" || text === "~" || text === "null" || text === "Null" || text === "NULL") return null;
	if (text === "true" || text === "True" || text === "TRUE") return true;
	if (text === "false" || text === "False" || text === "FALSE") return false;
	if (text.startsWith("\"") && text.endsWith("\"") && text.length >= 2) return unescapeDoubleQuoted(text.slice(1, -1));
	if (text.startsWith("'") && text.endsWith("'") && text.length >= 2) return text.slice(1, -1).replace(/''/g, "'");
	if (text.startsWith("[") && text.endsWith("]")) return splitFlowItems(text.slice(1, -1)).map(parseYamlScalar);
	if (text.startsWith("{") && text.endsWith("}")) {
		const out = {};
		for (const item of splitFlowItems(text.slice(1, -1))) {
			const kv = splitYamlKey(item);
			if (kv) out[kv.key] = parseYamlScalar(kv.rest);
		}
		return out;
	}
	if (/^[-+]?(?:\d[\d_]*)(?:\.\d+)?(?:[eE][-+]?\d+)?$/.test(text) || /^[-+]?\.\d+$/.test(text)) return Number(text.replace(/_/g, ""));
	if (/^0x[0-9a-fA-F]+$/.test(text)) return Number.parseInt(text.slice(2), 16);
	if (text === ".inf" || text === "+.inf") return Number.POSITIVE_INFINITY;
	if (text === "-.inf") return Number.NEGATIVE_INFINITY;
	return text;
}
var YamlReader = class {
	lines;
	raw;
	pos = 0;
	constructor(text) {
		this.raw = text.split(/\r?\n/);
		const lines = [];
		for (let no = 0; no < this.raw.length; no++) {
			const line = this.raw[no];
			if (/^---\s*$/.test(line) || /^\.\.\.\s*$/.test(line)) {
				if (lines.length) break;
				continue;
			}
			const stripped = stripYamlComment(line).replace(/\s+$/, "");
			if (stripped.trim() === "") continue;
			if (stripped.startsWith("	")) throw new Error(`YAML line ${no + 1}: tabs are not allowed for indentation`);
			const indent = stripped.length - stripped.trimStart().length;
			lines.push({
				indent,
				text: stripped.trim(),
				no
			});
		}
		this.lines = lines;
	}
	parseDocument() {
		if (this.lines.length === 0) return null;
		const value = this.parseBlock(this.lines[0].indent);
		if (this.pos < this.lines.length) {
			const line = this.lines[this.pos];
			throw new Error(`YAML line ${line.no + 1}: unexpected indentation`);
		}
		return value;
	}
	isSeqItem(text) {
		return text === "-" || text.startsWith("- ");
	}
	parseBlock(indent) {
		const line = this.lines[this.pos];
		if (this.isSeqItem(line.text)) return this.parseSeq(indent);
		if (splitYamlKey(line.text)) return this.parseMap(indent);
		this.pos++;
		return parseYamlScalar(line.text);
	}
	/** The value after `key:` / `- ` with nothing inline: a nested block, a same-indent sequence (map values only), or null. */
	parseNested(parentIndent, allowSameIndentSeq) {
		const next = this.lines[this.pos];
		if (!next) return null;
		if (next.indent > parentIndent) return this.parseBlock(next.indent);
		if (allowSameIndentSeq && next.indent === parentIndent && this.isSeqItem(next.text)) return this.parseSeq(parentIndent);
		return null;
	}
	/** `|` / `>` block scalar: the raw lines indented deeper than the parent, until the first shallower non-blank line. */
	parseBlockScalar(header, parentIndent, fromRawLine) {
		const folded = header.startsWith(">");
		const keep = header.includes("+");
		const strip = header.includes("-");
		const body = [];
		let blockIndent = -1;
		let rawNo = fromRawLine + 1;
		for (; rawNo < this.raw.length; rawNo++) {
			const line = this.raw[rawNo];
			if (line.trim() === "") {
				body.push("");
				continue;
			}
			const ind = line.length - line.trimStart().length;
			if (ind <= parentIndent) break;
			if (blockIndent < 0) blockIndent = ind;
			if (ind < blockIndent) break;
			body.push(line.slice(blockIndent));
		}
		while (this.pos < this.lines.length && this.lines[this.pos].no < rawNo) this.pos++;
		let trailing = 0;
		while (body.length && body[body.length - 1] === "") {
			body.pop();
			trailing++;
		}
		const joined = folded ? body.join("\n").replace(/([^\n])\n(?=[^\n ])/g, "$1 ") : body.join("\n");
		if (strip) return joined;
		return joined + (keep ? "\n".repeat(trailing + 1) : "\n");
	}
	parseValueAfter(rest, indent, rawNo, allowSameIndentSeq) {
		if (rest === "") return this.parseNested(indent, allowSameIndentSeq);
		if (/^[|>][+-]?\d*$/.test(rest)) return this.parseBlockScalar(rest, indent, rawNo);
		if (/^[&*!]/.test(rest)) throw new Error(`YAML line ${rawNo + 1}: anchors, aliases and tags are not supported`);
		return parseYamlScalar(rest);
	}
	parseMap(indent) {
		const out = {};
		while (this.pos < this.lines.length) {
			const line = this.lines[this.pos];
			if (line.indent < indent) break;
			if (line.indent > indent) throw new Error(`YAML line ${line.no + 1}: unexpected indentation`);
			const kv = splitYamlKey(line.text);
			if (!kv || this.isSeqItem(line.text)) break;
			this.pos++;
			out[kv.key] = this.parseValueAfter(kv.rest, indent, line.no, true);
		}
		return out;
	}
	parseSeq(indent) {
		const out = [];
		while (this.pos < this.lines.length) {
			const line = this.lines[this.pos];
			if (line.indent !== indent || !this.isSeqItem(line.text)) break;
			const rest = line.text.slice(1).trimStart();
			const offset = line.text.length - rest.length;
			if (rest !== "" && (this.isSeqItem(rest) || splitYamlKey(rest) !== null)) {
				this.lines[this.pos] = {
					indent: indent + offset,
					text: rest,
					no: line.no
				};
				out.push(this.parseBlock(indent + offset));
				continue;
			}
			this.pos++;
			out.push(this.parseValueAfter(rest, indent, line.no, false));
		}
		return out;
	}
};
/** Parses the YAML subset described above. Throws `Error("YAML line N: …")` on what it cannot read. */
function parseYamlSubset(text) {
	return new YamlReader(text).parseDocument();
}
/** The built-in YAML-subset parser (see the limits in this file's comment). */
const yamlTreeParser = {
	name: "yaml",
	parse: parseYamlSubset
};
const ZERO = {
	added: 0,
	removed: 0,
	changed: 0,
	moved: 0
};
function isTreeObject(v) {
	return typeof v === "object" && v !== null && !Array.isArray(v);
}
function isTreeArray(v) {
	return Array.isArray(v);
}
function kindOf(v) {
	if (isTreeArray(v)) return "array";
	return isTreeObject(v) ? "object" : "value";
}
function sumCounts(children) {
	let added = 0;
	let removed = 0;
	let changed = 0;
	let moved = 0;
	for (const c of children) {
		added += c.counts.added;
		removed += c.counts.removed;
		changed += c.counts.changed;
		moved += c.counts.moved;
	}
	return {
		added,
		removed,
		changed,
		moved
	};
}
function pointer(path) {
	return path.length === 0 ? "" : `/${path.map((p) => String(p).replace(/~/g, "~0").replace(/\//g, "~1")).join("/")}`;
}
function entriesOf(v) {
	if (isTreeArray(v)) return v.map((item, i) => [i, item]);
	if (isTreeObject(v)) return Object.entries(v);
	return [];
}
/** A whole subtree on one side only (added or removed), children included so it can be expanded. */
function wholeNode(value, key, path, status) {
	const children = entriesOf(value).map(([k, v]) => wholeNode(v, k, [...path, k], status));
	const counts = status === "unchanged" ? ZERO : {
		...ZERO,
		[status]: 1
	};
	return {
		id: pointer(path),
		key,
		path,
		status,
		kind: kindOf(value),
		...status === "added" ? {} : { oldValue: value },
		...status === "removed" ? {} : { newValue: value },
		children,
		counts
	};
}
function deepEqual(a, b) {
	if (a === b) return true;
	if (isTreeArray(a) && isTreeArray(b)) return a.length === b.length && a.every((v, i) => deepEqual(v, b[i]));
	if (isTreeObject(a) && isTreeObject(b)) {
		const ka = Object.keys(a);
		if (ka.length !== Object.keys(b).length) return false;
		return ka.every((k) => k in b && deepEqual(a[k], b[k]));
	}
	return Number.isNaN(a) && Number.isNaN(b);
}
function itemId(options, item, path) {
	const key = options.arrayKey;
	if (key === void 0) return void 0;
	if (typeof key === "function") return key(item, path);
	if (isTreeObject(item)) {
		const v = item[key];
		if (typeof v === "string" || typeof v === "number") return String(v);
	}
}
function diffArrays(a, b, path, options) {
	const aIds = a.map((item) => itemId(options, item, path));
	const bIds = b.map((item) => itemId(options, item, path));
	if (!(options.arrayKey !== void 0 && aIds.every((id) => id !== void 0) && bIds.every((id) => id !== void 0))) {
		const out = [];
		const n = Math.max(a.length, b.length);
		for (let i = 0; i < n; i++) if (i >= a.length) out.push(wholeNode(b[i], i, [...path, i], "added"));
		else if (i >= b.length) out.push(wholeNode(a[i], i, [...path, i], "removed"));
		else out.push(diffValues(a[i], b[i], i, [...path, i], options));
		return out;
	}
	const oldIndex = /* @__PURE__ */ new Map();
	aIds.forEach((id, i) => {
		if (id !== void 0 && !oldIndex.has(id)) oldIndex.set(id, i);
	});
	const newIds = new Set(bIds.filter((id) => id !== void 0));
	const movedIds = /* @__PURE__ */ new Set();
	if (options.detectMoves ?? true) {
		const sharedOld = aIds.filter((id) => id !== void 0 && newIds.has(id));
		const sharedNew = bIds.filter((id) => id !== void 0 && oldIndex.has(id));
		const lcs = diffLines(sharedOld, sharedNew, { algorithm: myersDiff });
		for (const c of lcs.changes) if (c.op === "insert") for (let i = c.bStart; i < c.bEnd; i++) movedIds.add(sharedNew[i]);
	}
	const out = [];
	const removedBefore = (limit, from) => {
		for (let i = from; i < limit; i++) {
			const id = aIds[i];
			if (id !== void 0 && !newIds.has(id)) out.push({
				...wholeNode(a[i], i, [...path, `${i}~old`], "removed"),
				key: i,
				oldIndex: i
			});
		}
	};
	let cursor = 0;
	b.forEach((item, j) => {
		const id = bIds[j];
		const oi = id === void 0 ? void 0 : oldIndex.get(id);
		if (oi === void 0) {
			out.push(wholeNode(item, j, [...path, j], "added"));
			return;
		}
		if (oi >= cursor) {
			removedBefore(oi, cursor);
			cursor = oi + 1;
		}
		const node = diffValues(a[oi], item, j, [...path, j], options);
		const moved = id !== void 0 && movedIds.has(id);
		if (moved && node.status === "unchanged") out.push({
			...node,
			status: "moved",
			oldIndex: oi,
			counts: {
				...ZERO,
				moved: 1
			}
		});
		else out.push({
			...node,
			oldIndex: oi,
			...moved ? {
				moved: true,
				counts: {
					...node.counts,
					moved: node.counts.moved + 1
				}
			} : {}
		});
	});
	removedBefore(a.length, cursor);
	return out;
}
function diffValues(a, b, key, path, options) {
	const id = pointer(path);
	const ka = kindOf(a);
	const kb = kindOf(b);
	if (ka !== kb || ka === "value") {
		if (deepEqual(a, b)) return wholeNode(b, key, path, "unchanged");
		return {
			id,
			key,
			path,
			status: "changed",
			kind: kb,
			oldValue: a,
			newValue: b,
			children: [],
			counts: {
				...ZERO,
				changed: 1
			}
		};
	}
	let children;
	if (isTreeArray(a) && isTreeArray(b)) children = diffArrays(a, b, path, options);
	else if (isTreeObject(a) && isTreeObject(b)) {
		children = [];
		for (const [k, v] of Object.entries(b)) children.push(k in a ? diffValues(a[k], v, k, [...path, k], options) : wholeNode(v, k, [...path, k], "added"));
		for (const [k, v] of Object.entries(a)) {
			if (k in b) continue;
			const node = wholeNode(v, k, [...path, k], "removed");
			const oldKeys = Object.keys(a);
			const before = oldKeys.slice(0, oldKeys.indexOf(k)).toReversed().find((p) => p in b);
			const at = before === void 0 ? -1 : children.findIndex((c) => c.key === before);
			children.splice(at + 1, 0, node);
		}
	} else children = [];
	const counts = sumCounts(children);
	return {
		id,
		key,
		path,
		status: counts.added + counts.removed + counts.changed + counts.moved > 0 ? "changed" : "unchanged",
		kind: kb,
		oldValue: a,
		newValue: b,
		children,
		counts
	};
}
/** Structural diff of two values. The root node has an empty path and key `""`. */
function treeDiff(oldValue, newValue, options = {}) {
	return diffValues(oldValue, newValue, "", [], options);
}
/** Total changes of a tree (added + removed + changed + moved). */
function treeDiffChangeCount(counts) {
	return counts.added + counts.removed + counts.changed + counts.moved;
}
/** The visible rows of a diff tree, depth first, honouring expand state and the only-changes filter. */
function flattenTreeDiff(root, options) {
	const rows = [];
	const visit = (node, depth) => {
		for (const child of node.children) {
			if (options.onlyChanges && child.status === "unchanged") continue;
			const expandable = child.children.length > 0;
			const expanded = expandable && options.expanded.has(child.id);
			rows.push({
				node: child,
				depth,
				expandable,
				expanded
			});
			if (expanded) visit(child, depth + 1);
		}
	};
	visit(root, 0);
	return rows;
}
/** Every container id in the tree (for "expand all"), optionally only those with changes inside. */
function treeDiffContainerIds(root, onlyDirty = false) {
	const ids = [];
	const visit = (node) => {
		for (const child of node.children) {
			if (child.children.length === 0) continue;
			if (!onlyDirty || child.status === "changed") ids.push(child.id);
			visit(child);
		}
	};
	visit(root);
	return ids;
}
/** The changes a reader steps through with next/prev: the outermost changed node of each change, depth first. */
function treeDiffChangeTargets(root) {
	const out = [];
	const visit = (node) => {
		for (const child of node.children) {
			if (child.status === "unchanged") continue;
			if (child.status === "changed" && child.children.length > 0) {
				if (child.moved) out.push(child);
				visit(child);
			} else out.push(child);
		}
	};
	visit(root);
	return out;
}
/** Ids of every ancestor of `id` in the tree (to expand before revealing it). */
function treeDiffAncestorIds(root, id) {
	const trail = [];
	const find = (node) => {
		for (const child of node.children) {
			if (child.id === id) return true;
			if (child.children.length && find(child)) {
				trail.push(child.id);
				return true;
			}
		}
		return false;
	};
	find(root);
	return trail.toReversed();
}
/** A short one-line preview of a value (`{3 keys}`, `[5 items]`, `"text"`, `42`). */
function formatTreeDiffValue(value, maxLength = 80) {
	if (value === void 0) return "";
	if (isTreeArray(value)) return `[${value.length} ${value.length === 1 ? "item" : "items"}]`;
	if (isTreeObject(value)) {
		const n = Object.keys(value).length;
		return `{${n} ${n === 1 ? "key" : "keys"}}`;
	}
	const text = typeof value === "string" ? JSON.stringify(value) : String(value);
	return text.length > maxLength ? `${text.slice(0, maxLength - 1)}…` : text;
}
//#endregion
export { flattenTreeDiff, formatTreeDiffValue, jsonTreeParser, parseYamlSubset, toTreeDiffValue, treeDiff, treeDiffAncestorIds, treeDiffChangeCount, treeDiffChangeTargets, treeDiffContainerIds, yamlTreeParser };
