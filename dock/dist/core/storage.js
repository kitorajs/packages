import { restore, serialize } from "./persist.js";
//#region src/core/storage.ts
/** An in-memory named store: tests, demos, or a session-only app. Values are copied through JSON so a later edit never leaks in. */
function memoryLayoutStore(seed = {}) {
	const values = new Map(Object.entries(seed).map(([k, v]) => [k, JSON.stringify(v)]));
	return {
		list: () => [...values.keys()],
		load: (name) => {
			const text = values.get(name);
			return text === void 0 ? null : JSON.parse(text);
		},
		save: (name, json) => void values.set(name, JSON.stringify(json)),
		remove: (name) => void values.delete(name)
	};
}
/** One name of a store as a single slot (what `<Dock storage>` takes). */
function layoutSlot(store, name) {
	return {
		load: () => store.load(name),
		save: (json) => store.save(name, json),
		clear: () => store.remove(name)
	};
}
/** An in-memory slot. */
function memoryStorage() {
	return layoutSlot(memoryLayoutStore(), "default");
}
/** Wraps a named store as a `LayoutLibrary`: saves serialize, opens go through `restore`. */
function createLayoutLibrary(store) {
	return {
		names: async () => [...await store.list()],
		saveAs: async (name, layout) => {
			await store.save(name, serialize(layout));
		},
		open: async (name, options = {}) => {
			try {
				const json = await store.load(name);
				if (json === null || json === void 0) return restore(null, options);
				return restore(json, options);
			} catch (error) {
				return restore(error instanceof Error ? error.message : "store failed", options);
			}
		},
		remove: async (name) => {
			await store.remove(name);
		}
	};
}
//#endregion
export { createLayoutLibrary, layoutSlot, memoryLayoutStore, memoryStorage };
