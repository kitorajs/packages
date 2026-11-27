//#region src/core/model/composite.ts
/** Marks the composite segment of a key. */
const COMPOSITE_KEY_MARK = "@";
/** The instance key of composite `id` in the innermost scope of `scopes` (or the root). */
function compositeKey(scopes, id) {
	const scope = scopes[scopes.length - 1] ?? "";
	return scope ? `${scope}.@${id}` : `@${id}`;
}
/** Is `key` a composite key (its last segment starts with the mark)? */
function isCompositeKey(key) {
	const last = key.slice(key.lastIndexOf(".") + 1);
	return last.startsWith("@") && last.length > 1;
}
/** Composite control types whose value is a boolean (a native post reads `"true"` / `"on"` as true). */
const COMPOSITE_CONTROLS_BOOLEAN = /* @__PURE__ */ new Set(["switch", "checkbox"]);
//#endregion
export { COMPOSITE_CONTROLS_BOOLEAN, COMPOSITE_KEY_MARK, compositeKey, isCompositeKey };
