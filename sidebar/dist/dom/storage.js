//#region src/dom/storage.ts
/** Cookie lifetime, seconds: a year, like shadcn's sidebar cookie. */
const COOKIE_MAX_AGE_S = 31536e3;
/** `localStorage`, or nothing when it is absent (the server) or blocked. */
function localStorageAdapter(storage = typeof localStorage === "undefined" ? null : localStorage) {
	return {
		load: (key) => storage?.getItem(key) ?? null,
		save: (key, value) => storage?.setItem(key, value)
	};
}
/** A map in memory; `seed` pre-fills it. */
function memoryStorage(seed = {}) {
	const map = new Map(Object.entries(seed));
	return {
		load: (key) => map.get(key) ?? null,
		save: (key, value) => {
			map.set(key, value);
		},
		entries: () => map
	};
}
/** One cookie per key, URI-encoded; reads `header` when there is no document. */
function cookieStorage(options = {}) {
	const doc = options.document === void 0 ? typeof document === "undefined" ? null : document : options.document;
	const read = (key) => {
		const source = doc ? doc.cookie : options.header ?? "";
		for (const part of source.split(/;\s*/)) {
			const eq = part.indexOf("=");
			if (eq > 0 && decodeURIComponent(part.slice(0, eq)) === key) return decodeURIComponent(part.slice(eq + 1));
		}
		return null;
	};
	return {
		load: read,
		save: (key, value) => {
			if (!doc) return;
			doc.cookie = `${encodeURIComponent(key)}=${encodeURIComponent(value)}; path=${options.path ?? "/"}; max-age=${options.maxAgeSeconds ?? 31536e3}; samesite=lax`;
		}
	};
}
//#endregion
export { COOKIE_MAX_AGE_S, cookieStorage, localStorageAdapter, memoryStorage };
