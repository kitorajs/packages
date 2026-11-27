"use client";
import { SNAPSHOT_VALUE_FIELDS } from "../core/manager.js";
import { useWindowsContext } from "./context.js";
import { useCallback, useRef, useSyncExternalStore } from "react";
//#region src/react/hooks.ts
/** The provider's manager, for code that drives it directly. */
function useWindowManager() {
	return useWindowsContext().manager;
}
/** The whole desktop snapshot; re-renders on every change. Prefer `useWindowSnapshot` for one window. */
function useDesktopSnapshot() {
	const { manager } = useWindowsContext();
	return useSyncExternalStore(manager.subscribe, manager.getSnapshot, manager.getSnapshot);
}
/** One window's snapshot, or null when it is not open; re-renders only when that window changes (W116). */
function useWindowSnapshot(id) {
	const { manager } = useWindowsContext();
	const read = useCallback(() => manager.get(id), [manager, id]);
	return useSyncExternalStore(manager.subscribe, read, read);
}
/**
* Fields the dom binding paints straight onto the element (W113, W116): the
* normal rect and the z-index. The shown frame counts only as "shown or not".
* A change to these alone needs no React render, which is what keeps a focus
* change cheap with 50 windows: raising one window renumbers the z-index of
* every window above it (W64), and none of them re-renders for it.
*/
const PAINTED_FIELDS = /* @__PURE__ */ new Set(["rect", "z"]);
function sameView(a, b) {
	return a.frame === null === (b.frame === null) && SNAPSHOT_VALUE_FIELDS.every((k) => PAINTED_FIELDS.has(k) || Object.is(a[k], b[k]));
}
/**
* One window's snapshot for RENDERING: like `useWindowSnapshot`, but the value
* stays the same object while only painted geometry changed, so the window's
* chrome and content do not re-render on a move commit elsewhere or a z-index
* renumbering. Its `frame`, `rect` and `z` may be stale: read live geometry
* from the manager (`frameOf`, `zIndex`), never from this.
*/
function useWindowView(id) {
	const { manager } = useWindowsContext();
	const last = useRef(null);
	const read = useCallback(() => {
		const next = manager.get(id);
		const prev = last.current;
		if (prev && next && sameView(prev, next)) return prev;
		last.current = next;
		return next;
	}, [manager, id]);
	return useSyncExternalStore(manager.subscribe, read, read);
}
/** Every open window in open order, with the focused one marked: the window list API (W72). */
function useWindowList() {
	return useDesktopSnapshot().windows;
}
//#endregion
export { useDesktopSnapshot, useWindowList, useWindowManager, useWindowSnapshot, useWindowView };
