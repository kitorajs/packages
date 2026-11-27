//#region src/internal/json.ts
/** A plain object (not an array, not null). */
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
/** `v` as a JSON value, or `undefined` when it has no JSON form. */
function toJsonValue(v) {
	if (v === null || typeof v === "string" || typeof v === "boolean") return v;
	if (typeof v === "number") return Number.isFinite(v) ? v : void 0;
	if (Array.isArray(v)) {
		const out = [];
		for (const x of v) {
			const j = toJsonValue(x);
			if (j !== void 0) out.push(j);
		}
		return out;
	}
	if (isRecord(v)) return toJsonObject(v);
}
/** A record's JSON-representable entries; `undefined` for anything that is not a plain object. */
function toJsonObject(v) {
	if (!isRecord(v)) return void 0;
	const out = {};
	for (const [k, x] of Object.entries(v)) {
		const j = toJsonValue(x);
		if (j !== void 0) out[k] = j;
	}
	return out;
}
//#endregion
export { isRecord, toJsonObject, toJsonValue };
