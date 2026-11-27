"use client";
import { LocalStorageViewStorage } from "./storage/local-storage-view-storage.js";
import * as React from "react";
//#region src/views/use-saved-views.ts
/**
* Manages saved views for one grid. The list is the union of:
*   - `builtinViews` (read-only, can be duplicated by save-as)
*   - storage views (created by the user)
*/
function useSavedViews({ scope, storage, builtinViews }) {
	const storageRef = React.useRef(null);
	if (!storageRef.current) storageRef.current = storage ?? new LocalStorageViewStorage(scope);
	const store = storageRef.current;
	const [userViews, setUserViews] = React.useState([]);
	const [loading, setLoading] = React.useState(true);
	const reload = React.useCallback(async () => {
		setLoading(true);
		try {
			const list = await store.list();
			setUserViews(list);
		} finally {
			setLoading(false);
		}
	}, [store]);
	React.useEffect(() => {
		reload();
	}, [reload]);
	const builtins = React.useMemo(() => (builtinViews ?? []).map((v) => ({
		...v,
		isBuiltin: true
	})), [builtinViews]);
	const allViews = React.useMemo(() => {
		const userSorted = userViews.toSorted((a, b) => {
			if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
			return a.name.localeCompare(b.name);
		});
		return [...builtins, ...userSorted];
	}, [builtins, userViews]);
	return {
		views: allViews,
		defaultView: React.useMemo(() => allViews.find((v) => v.isDefault) ?? null, [allViews]),
		loading,
		save: React.useCallback(async (view) => {
			const saved = await store.save(view);
			await reload();
			return saved;
		}, [store, reload]),
		remove: React.useCallback(async (id) => {
			await store.delete(id);
			await reload();
		}, [store, reload]),
		setDefault: React.useCallback(async (id) => {
			await store.setDefault(id);
			await reload();
		}, [store, reload]),
		setFavorite: React.useCallback(async (id, favorite) => {
			await store.setFavorite(id, favorite);
			await reload();
		}, [store, reload]),
		reload
	};
}
//#endregion
export { useSavedViews };
