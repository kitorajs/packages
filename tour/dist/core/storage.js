//#region src/core/storage.ts
/** An in-memory store: the SSR and test default, and what a host passes to opt out of persistence. */
function memoryStorage(initial = {}) {
	const map = new Map(Object.entries(initial));
	return {
		get: (key) => map.get(key) ?? null,
		set: (key, value) => {
			map.set(key, value);
		},
		remove: (key) => {
			map.delete(key);
		}
	};
}
/** Parses JSON without throwing; `undefined` when the text is missing or not JSON. */
function safeJson(text) {
	if (text === null) return void 0;
	try {
		return JSON.parse(text);
	} catch {
		return;
	}
}
/** Narrowing helper for parsed snapshots: a plain object. */
function isRecord(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
/** A stored list of ids (seen announcements, dismissed beacons); anything else reads as empty. */
function parseIdList(text) {
	const value = safeJson(text);
	if (!Array.isArray(value)) return [];
	return value.filter((v) => typeof v === "string");
}
/** The list with `id` added once (order kept, so the oldest stays first). */
function addId(list, id) {
	return list.includes(id) ? list : [...list, id];
}
//#endregion
export { addId, isRecord, memoryStorage, parseIdList, safeJson };
