//#region src/core/json.ts
/** The kind of a JSON value (`array` and `null` told apart from `object`). */
function jsonKind(value) {
	if (value === null) return "null";
	if (Array.isArray(value)) return "array";
	switch (typeof value) {
		case "string": return "string";
		case "number": return "number";
		case "boolean": return "boolean";
		default: return "object";
	}
}
/** Whether a JSON value is an object (not an array, not `null`). */
function isJsonObject(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
/** The children of a container as `[segment, value]` pairs; a primitive has none. */
function jsonEntries(value) {
	if (Array.isArray(value)) return value.map((v, i) => [i, v]);
	if (isJsonObject(value)) return Object.entries(value);
	return [];
}
/** Path styles for "Copy path": JS accessor (`$.users[0].name`), JSON Pointer (`/users/0/name`) or jq (`.users[0].name`). */
const JSON_PATH_FORMATS = [
	"js",
	"pointer",
	"jq"
];
const IDENTIFIER = /^[A-Za-z_$][\w$]*$/;
/** Formats a path for copying. Keys that are not identifiers use bracket-quoted form; pointer escapes `~` and `/` (RFC 6901). */
function formatJsonPath(path, format = "js") {
	if (format === "pointer") return path.map((s) => `/${String(s).replace(/~/g, "~0").replace(/\//g, "~1")}`).join("");
	const root = format === "js" ? "$" : "";
	const body = path.map((s) => typeof s === "number" ? `[${s}]` : IDENTIFIER.test(s) ? `.${s}` : `[${JSON.stringify(s)}]`).join("");
	return format === "jq" && body === "" ? "." : root + body;
}
/** A stable string key for a path (used for open-state and match sets). */
function pathKey(path) {
	return JSON.stringify(path);
}
/** A one-line preview of a value, for a collapsed node or a primitive: `{3 keys}`, `[12 items]`, `"text"`. */
function jsonPreview(value) {
	if (Array.isArray(value)) return `[${value.length} ${value.length === 1 ? "item" : "items"}]`;
	if (isJsonObject(value)) {
		const n = Object.keys(value).length;
		return `{${n} ${n === 1 ? "key" : "keys"}}`;
	}
	return JSON.stringify(value);
}
const EMPTY_RESULT = {
	matches: /* @__PURE__ */ new Set(),
	open: /* @__PURE__ */ new Set(),
	ordered: []
};
/** Case-insensitive search over keys and primitive values. An empty query matches nothing. */
function searchJson(root, query) {
	const q = query.trim().toLowerCase();
	if (!q) return EMPTY_RESULT;
	const matches = /* @__PURE__ */ new Set();
	const open = /* @__PURE__ */ new Set();
	const ordered = [];
	const walk = (value, path) => {
		let hit = false;
		const last = path[path.length - 1];
		if (last !== void 0 && String(last).toLowerCase().includes(q)) hit = true;
		const entries = jsonEntries(value);
		if (entries.length === 0 && jsonKind(value) !== "object" && jsonKind(value) !== "array") {
			if (String(value).toLowerCase().includes(q)) hit = true;
		}
		const key = pathKey(path);
		if (hit) {
			matches.add(key);
			ordered.push(key);
		}
		let below = false;
		for (const [segment, child] of entries) if (walk(child, [...path, segment])) below = true;
		if (below) open.add(key);
		return hit || below;
	};
	walk(root, []);
	return {
		matches,
		open,
		ordered
	};
}
/** Keys of every container down to `depth` (root = depth 0), the default-open set. */
function openToDepth(root, depth) {
	const out = /* @__PURE__ */ new Set();
	const walk = (value, path) => {
		if (path.length >= depth) return;
		const entries = jsonEntries(value);
		if (entries.length === 0) return;
		out.add(pathKey(path));
		for (const [segment, child] of entries) walk(child, [...path, segment]);
	};
	walk(root, []);
	return out;
}
/** Reads a value at a path; undefined when the path does not exist. */
function jsonAt(root, path) {
	let current = root;
	for (const segment of path) {
		if (current === void 0) return void 0;
		if (Array.isArray(current) && typeof segment === "number") current = current[segment];
		else if (isJsonObject(current) && typeof segment === "string") current = current[segment];
		else return void 0;
	}
	return current;
}
/**
* The visible lines of a tree whose open containers are the keys in `open`: each node, and
* after an open container's children its closing-bracket line. A renderer draws them in order;
* keyboard navigation walks the ones that are not `closing`.
*/
function flattenJson(root, open) {
	const lines = [];
	const walk = (value, path, last) => {
		const key = pathKey(path);
		const entries = jsonEntries(value);
		const container = entries.length > 0;
		const isOpen = container && open.has(key);
		lines.push({
			path,
			key,
			value,
			depth: path.length,
			container,
			open: isOpen,
			last,
			closing: false
		});
		if (!isOpen) return;
		entries.forEach(([segment, child], i) => walk(child, [...path, segment], i === entries.length - 1));
		lines.push({
			path,
			key: `${key}:close`,
			value,
			depth: path.length,
			container,
			open: true,
			last,
			closing: true
		});
	};
	walk(root, [], true);
	return lines;
}
//#endregion
export { JSON_PATH_FORMATS, flattenJson, formatJsonPath, isJsonObject, jsonAt, jsonEntries, jsonKind, jsonPreview, openToDepth, pathKey, searchJson };
