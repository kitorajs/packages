//#region src/core/validate.ts
/**
* Normalize a Standard Schema issue path into the canonical dot-index string.
* Segments may be bare `PropertyKey` or `{ key }` objects (vendor-dependent);
* an empty/absent path → "" = the form-level bucket.
*/
function normalizeIssuePath(path) {
	if (!path || path.length === 0) return "";
	return path.map((seg) => String(typeof seg === "object" && seg !== null ? seg.key : seg)).join(".");
}
/** Map raw Standard Schema issues to engine `Issue`s with normalized paths. */
function toIssues(raw) {
	return raw.map((i) => ({
		path: normalizeIssuePath(i.path),
		message: i.message
	}));
}
/** Is `path` within the validation `scope` prefix? (subset-by-prefix, K4) */
function inScope(path, scope) {
	return path === scope || path.startsWith(scope + ".");
}
/** Thenable check used to keep sync validation sync: only a returned promise makes a pass async. */
function isPromise(v) {
	return typeof v === "object" && v !== null && "then" in v && typeof v.then === "function";
}
//#endregion
export { inScope, isPromise, normalizeIssuePath, toIssues };
