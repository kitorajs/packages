//#region src/dom/storage.ts
/** localStorage under `prefix + key`. Quota and privacy-mode errors reject the save, never throw sync. */
function localBoardStorage(prefix = "kitora.whiteboard:") {
	return {
		async load(key) {
			try {
				return globalThis.localStorage?.getItem(prefix + key) ?? null;
			} catch {
				return null;
			}
		},
		async save(key, json) {
			globalThis.localStorage?.setItem(prefix + key, json);
		}
	};
}
/** In-memory board storage for tests and demos, optionally pre-filled with `seed` (key to JSON). */
function memoryBoardStorage(seed = {}) {
	const map = new Map(Object.entries(seed));
	return {
		load: async (key) => map.get(key) ?? null,
		save: async (key, json) => {
			map.set(key, json);
		}
	};
}
//#endregion
export { localBoardStorage, memoryBoardStorage };
