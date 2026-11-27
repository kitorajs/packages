//#region src/ui/recents.ts
/** How many recent ids a store keeps by default. */
const DEFAULT_RECENT_LIMIT = 8;
function createStore(initial, limit, persist) {
	let ids = initial.slice(0, limit);
	const listeners = /* @__PURE__ */ new Set();
	return {
		list: () => ids,
		push(id) {
			ids = [id, ...ids.filter((other) => other !== id)].slice(0, limit);
			persist(ids);
			for (const listener of listeners) listener();
		},
		subscribe(listener) {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
/** Recent ids in memory (the default). */
function memoryRecentStore(limit = 8) {
	return createStore([], limit, () => {});
}
/** Recent ids in `localStorage` under `key` (opt-in). A storage that throws (private mode) degrades to memory. */
function localStorageRecentStore(key, limit = 8) {
	const storage = typeof localStorage === "undefined" ? void 0 : localStorage;
	let initial = [];
	try {
		const value = JSON.parse(storage?.getItem(key) ?? "[]");
		if (Array.isArray(value)) initial = value.filter((item) => typeof item === "string");
	} catch {
		initial = [];
	}
	return createStore(initial, limit, (ids) => {
		try {
			storage?.setItem(key, JSON.stringify(ids));
		} catch {}
	});
}
//#endregion
export { DEFAULT_RECENT_LIMIT, localStorageRecentStore, memoryRecentStore };
