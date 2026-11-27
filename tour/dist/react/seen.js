"use client";
import { addId, parseIdList } from "../core/storage.js";
import { useStorage } from "./storage.js";
import { useCallback, useEffect, useState } from "react";
//#region src/react/seen.ts
/** The window event a write fires; `detail` is the key. */
const SEEN_CHANGE_EVENT = "kitora:tour-seen";
/** A persisted set of seen ids under `key`, read after mount and kept in step across hooks on the same key; host-owned when `control.seen` is set. */
function useSeenSet(key, storageOption, control = {}) {
	const { seen: controlled, onSeenChange } = control;
	const storage = useStorage(storageOption);
	const [inner, setInner] = useState([]);
	const [loaded, setLoaded] = useState(false);
	const isControlled = controlled !== void 0;
	useEffect(() => {
		if (isControlled) return void 0;
		const read = () => setInner(parseIdList(storage.get(key)));
		read();
		setLoaded(true);
		const onChange = (event) => {
			if (event instanceof CustomEvent && event.detail === key) read();
		};
		window.addEventListener(SEEN_CHANGE_EVENT, onChange);
		return () => window.removeEventListener(SEEN_CHANGE_EVENT, onChange);
	}, [
		storage,
		key,
		isControlled
	]);
	const seen = controlled ?? inner;
	const write = useCallback((next) => {
		onSeenChange?.(next ?? []);
		if (isControlled) return;
		setInner(next ?? []);
		if (next === null) storage.remove(key);
		else storage.set(key, JSON.stringify(next));
		window.dispatchEvent(new CustomEvent(SEEN_CHANGE_EVENT, { detail: key }));
	}, [
		storage,
		key,
		isControlled,
		onSeenChange
	]);
	return {
		seen,
		ready: isControlled || loaded,
		isSeen: (id) => seen.includes(id),
		markSeen: (id) => write(addId(seen, id)),
		markAllSeen: (ids) => write(ids.reduce(addId, seen)),
		reset: () => write(null)
	};
}
//#endregion
export { SEEN_CHANGE_EVENT, useSeenSet };
