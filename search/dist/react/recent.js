"use client";
import { memoryRecentStore, pushRecent } from "../core/recent.js";
import { localRecentStore } from "../dom/storage.js";
import { useCallback, useEffect, useState } from "react";
//#region src/react/recent.ts
/** Recent searches with add / remove / clear. Pass `storageKey` to persist in localStorage, or your own `store`. */
function useRecentSearches(options = {}) {
	const [store] = useState(() => options.store ?? (options.storageKey ? localRecentStore(options.storageKey) : memoryRecentStore(options.initial)));
	const [recent, setRecent] = useState(options.initial ?? []);
	useEffect(() => {
		const stored = store.read();
		if (stored.length > 0) setRecent(stored);
	}, [store]);
	const limit = options.limit ?? 8;
	const update = useCallback((change) => {
		setRecent((list) => {
			const next = change(list);
			store.write(next);
			return next;
		});
	}, [store]);
	return {
		recent,
		add: useCallback((query) => update((list) => pushRecent(list, query, limit)), [update, limit]),
		remove: useCallback((query) => update((list) => list.filter((item) => item !== query)), [update]),
		clear: useCallback(() => update(() => []), [update])
	};
}
//#endregion
export { useRecentSearches };
