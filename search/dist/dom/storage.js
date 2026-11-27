//#region src/dom/storage.ts
/** A localStorage-backed store; falls back silently (empty list, no writes) when storage is blocked or absent (SSR). */
function localRecentStore(key) {
	return {
		read: () => {
			try {
				const raw = JSON.parse(globalThis.localStorage?.getItem(key) ?? "[]");
				return Array.isArray(raw) ? raw.filter((v) => typeof v === "string") : [];
			} catch {
				return [];
			}
		},
		write: (list) => {
			try {
				globalThis.localStorage?.setItem(key, JSON.stringify(list));
			} catch {}
		}
	};
}
//#endregion
export { localRecentStore };
