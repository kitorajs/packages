//#region src/core/json.ts
/** Type guard for arrays; `Array.isArray` alone does not narrow a readonly array type. */
function isJsonArray(value) {
	return Array.isArray(value);
}
/** The value as an object, or null for arrays, primitives and undefined. */
function jsonObject(value) {
	if (value === void 0 || value === null || typeof value !== "object" || isJsonArray(value)) return null;
	return value;
}
//#endregion
export { isJsonArray, jsonObject };
