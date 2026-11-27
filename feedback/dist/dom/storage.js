import { keyValueInboxStorage, memoryInboxStorage } from "../core/inbox.js";
//#region src/dom/storage.ts
/** Persists an inbox in `storage` (default `localStorage`) under `key`. */
function localInboxStorage(key, storage) {
	const target = storage ?? browserLocalStorage();
	return target ? keyValueInboxStorage(target, key) : memoryInboxStorage();
}
function browserLocalStorage() {
	try {
		return typeof localStorage === "undefined" ? void 0 : localStorage;
	} catch {
		return;
	}
}
//#endregion
export { localInboxStorage };
