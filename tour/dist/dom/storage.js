import { memoryStorage } from "../core/storage.js";
//#region src/dom/storage.ts
/** `localStorage` under `prefix`; falls back to memory when storage is unavailable (SSR, blocked). */
function localStorageAdapter(prefix = "kitora:tour:") {
	const store = typeof window === "undefined" ? null : probe();
	if (store === null) return memoryStorage();
	return {
		get: (key) => {
			try {
				return store.getItem(prefix + key);
			} catch {
				return null;
			}
		},
		set: (key, value) => {
			try {
				store.setItem(prefix + key, value);
			} catch {}
		},
		remove: (key) => {
			try {
				store.removeItem(prefix + key);
			} catch {}
		}
	};
}
function probe() {
	try {
		return window.localStorage;
	} catch {
		return null;
	}
}
//#endregion
export { localStorageAdapter };
