//#region src/dom/storage.ts
/** The window's localStorage, or null where it is missing or blocked. */
function storageOf() {
	try {
		return typeof localStorage === "undefined" ? null : localStorage;
	} catch {
		return null;
	}
}
function read(key) {
	try {
		const text = storageOf()?.getItem(key);
		return text === null || text === void 0 ? null : JSON.parse(text);
	} catch {
		return null;
	}
}
function write(key, json) {
	try {
		storageOf()?.setItem(key, JSON.stringify(json));
	} catch {}
}
function remove(key) {
	try {
		storageOf()?.removeItem(key);
	} catch {}
}
/** One slot in localStorage under `key`. */
function localStorageAdapter(key) {
	return {
		load: () => read(key),
		save: (json) => write(key, json),
		clear: () => remove(key)
	};
}
/** Named layouts in localStorage, one key per name: `${prefix}${name}`. */
function localStorageLayoutStore(prefix) {
	return {
		list: () => {
			const store = storageOf();
			if (!store) return [];
			const names = [];
			for (let i = 0; i < store.length; i++) {
				const key = store.key(i);
				if (key?.startsWith(prefix)) names.push(key.slice(prefix.length));
			}
			return names.toSorted();
		},
		load: (name) => read(prefix + name),
		save: (name, json) => write(prefix + name, json),
		remove: (name) => remove(prefix + name)
	};
}
//#endregion
export { localStorageAdapter, localStorageLayoutStore };
