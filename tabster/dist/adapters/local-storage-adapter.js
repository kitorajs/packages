//#region src/adapters/local-storage-adapter.ts
const PREFIX = "tabster:";
/** A Tabster adapter that saves the snapshot as JSON under a `tabster:`-prefixed key in `localStorage` (or the `storage` you pass); SSR safe, storage errors go to `onError`. */
function createLocalStorageAdapter(opts) {
	const fullKey = opts.key.startsWith(PREFIX) ? opts.key : PREFIX + opts.key;
	const onError = opts.onError ?? ((err, op) => console.warn(`[Tabster] localStorage ${op} failed for "${fullKey}":`, err));
	const getStore = () => {
		if (typeof window === "undefined") return null;
		try {
			return opts.storage ?? window.localStorage;
		} catch {
			return null;
		}
	};
	return {
		load: () => {
			const store = getStore();
			if (!store) return null;
			try {
				const raw = store.getItem(fullKey);
				if (!raw) return null;
				return JSON.parse(raw);
			} catch (err) {
				onError(err, "load");
				return null;
			}
		},
		save: (snapshot) => {
			const store = getStore();
			if (!store) return;
			try {
				store.setItem(fullKey, JSON.stringify(snapshot));
			} catch (err) {
				onError(err, "save");
			}
		},
		clear: () => {
			const store = getStore();
			if (!store) return;
			try {
				store.removeItem(fullKey);
			} catch (err) {
				onError(err, "clear");
			}
		}
	};
}
//#endregion
export { createLocalStorageAdapter };
