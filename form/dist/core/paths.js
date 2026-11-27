//#region src/core/paths.ts
/**
* Escape hatch for dynamic or beyond-ceiling paths: asserts a runtime string is
* a valid `FieldPath<T>` so it can pass the typed store API. Use sparingly — it
* bypasses static path checking. The supported fully-typed array path is the
* `<FieldArray.Row>` scoped API (form-react), not interpolated strings.
*/
function path(p) {
	return p;
}
//#endregion
export { path };
