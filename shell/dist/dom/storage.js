import { parseInspectorSnapshot } from "../core/storage.js";
//#region src/dom/storage.ts
/** A store under `key` in `storage` (default `localStorage` when there is one). */
function webStorageInspectorStore(key, storage) {
	const area = () => {
		try {
			return storage ?? (typeof localStorage === "undefined" ? null : localStorage);
		} catch {
			return null;
		}
	};
	return {
		load() {
			try {
				return parseInspectorSnapshot(area()?.getItem(key) ?? null);
			} catch {
				return null;
			}
		},
		save(snapshot) {
			try {
				area()?.setItem(key, JSON.stringify(snapshot));
			} catch {}
		}
	};
}
//#endregion
export { webStorageInspectorStore };
