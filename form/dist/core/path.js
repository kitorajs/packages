//#region src/core/path.ts
const segmentCache = /* @__PURE__ */ new Map();
/** `items[0].qty` / `items['k']` → canonical dot-index `items.0.qty` / `items.k`. */
function normalizePath(path) {
	return path.replace(/\[(['"]?)([^\]]+)\1\]/g, ".$2").replace(/^\./, "");
}
/** Parse a path into compiled segments (numeric segments become numbers). Cached. */
function parsePath(path) {
	const hit = segmentCache.get(path);
	if (hit) return hit;
	const norm = normalizePath(path);
	const segs = norm.length === 0 ? [] : norm.split(".").map((s) => /^\d+$/.test(s) ? Number(s) : s);
	segmentCache.set(path, segs);
	return segs;
}
/**
* Segments that would reach an object's prototype chain. Any path that crosses
* a trust boundary (a posted form, a message from another tab) is checked with
* {@link isSafePath} before it is written: `setIn(obj, "__proto__.x", 1)`
* would pollute every object in the realm.
*/
const UNSAFE_PATH_SEGMENTS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
/** True when no segment of `path` is in {@link UNSAFE_PATH_SEGMENTS}. */
function isSafePath(path) {
	return parsePath(path).every((s) => typeof s === "number" || !UNSAFE_PATH_SEGMENTS.has(s));
}
/** Read the value at a path; returns undefined for any missing intermediate node. */
function getIn(obj, path) {
	const segs = typeof path === "string" ? parsePath(path) : path;
	let cur = obj;
	for (const seg of segs) {
		if (cur == null) return void 0;
		cur = cur[seg];
	}
	return cur;
}
/**
* Immutable set with STRUCTURAL SHARING: only nodes along the changed path get
* new references; siblings keep identity so selectors stay cheap. Auto-vivifies
* missing intermediates (array when the next segment is numeric, else object).
*/
function setIn(obj, path, value) {
	return setInRec(obj, typeof path === "string" ? parsePath(path) : path, 0, value);
}
function setInRec(node, segs, i, value) {
	if (i === segs.length) return value;
	const seg = segs[i];
	const container = node === null || typeof node !== "object" ? typeof seg === "number" ? [] : {} : node;
	if (Array.isArray(container)) {
		const clone = container.slice();
		clone[seg] = setInRec(container[seg], segs, i + 1, value);
		return clone;
	}
	const clone = { ...container };
	clone[seg] = setInRec(container[seg], segs, i + 1, value);
	return clone;
}
/** Immutably remove the value at a path (clones along the spine). Used to strip local/derived keys at serialize. */
function deleteIn(obj, path) {
	const segs = typeof path === "string" ? parsePath(path) : path;
	if (segs.length === 0) return obj;
	return delRec(obj, segs, 0);
}
function delRec(node, segs, i) {
	if (node === null || typeof node !== "object") return node;
	const seg = segs[i];
	const last = i === segs.length - 1;
	if (Array.isArray(node)) {
		const clone = node.slice();
		if (last) clone.splice(seg, 1);
		else clone[seg] = delRec(node[seg], segs, i + 1);
		return clone;
	}
	const clone = { ...node };
	if (last) delete clone[seg];
	else clone[seg] = delRec(node[seg], segs, i + 1);
	return clone;
}
/** Structural deep equality (used for dirty/baseline diffing). */
function deepEqual(a, b) {
	if (Object.is(a, b)) return true;
	if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
	const aArr = Array.isArray(a);
	if (aArr !== Array.isArray(b)) return false;
	if (aArr) {
		const bArr = b;
		if (a.length !== bArr.length) return false;
		for (let i = 0; i < a.length; i++) if (!deepEqual(a[i], bArr[i])) return false;
		return true;
	}
	const ao = a;
	const bo = b;
	const ak = Object.keys(ao);
	if (ak.length !== Object.keys(bo).length) return false;
	for (const k of ak) if (!deepEqual(ao[k], bo[k])) return false;
	return true;
}
//#endregion
export { UNSAFE_PATH_SEGMENTS, deepEqual, deleteIn, getIn, isSafePath, normalizePath, parsePath, setIn };
