"use client";
import * as React from "react";
//#region src/keyboard/use-long-press.ts
/**
* `useDataGridLongPress` — touch long-press helper.
*
*   - Press an element matching `selector` for `duration` ms on a
*     touch device → fires `onLongPress(rowId, event)`.
*   - Synthetic click after the long-press is suppressed via
*     `shouldSuppressClick()` — call it inside your row's onClick.
*   - Mouse / pen pointer types are ignored (long-press is a touch-
*     only entry into selection mode by design).
*
* Layout-agnostic: `selector` defaults to `[data-row-id]`,
* `getRowId` defaults to `el.dataset.rowId`.
*/
const DEFAULT_SELECTOR = "[data-row-id]";
/**
* Fires `onLongPress` when a row is held on a touch screen, the touch entry into selection mode; returns pointer handlers and `shouldSuppressClick` for the click that follows.
*/
function useDataGridLongPress({ enabled, duration = 450, selector = DEFAULT_SELECTOR, getRowId = (el) => el.dataset.rowId ?? null, onLongPress }) {
	const timerRef = React.useRef(null);
	const firedRef = React.useRef(false);
	const cancel = () => {
		if (timerRef.current) clearTimeout(timerRef.current);
		timerRef.current = null;
	};
	return {
		onPointerDown: React.useCallback((event) => {
			if (!enabled) return;
			if (event.pointerType !== "touch") return;
			const el = event.target?.closest(selector);
			if (!el) return;
			const rowId = getRowId(el);
			if (!rowId) return;
			firedRef.current = false;
			cancel();
			timerRef.current = setTimeout(() => {
				firedRef.current = true;
				onLongPress(rowId, event.nativeEvent);
			}, duration);
		}, [
			enabled,
			duration,
			selector,
			getRowId,
			onLongPress
		]),
		onPointerUp: React.useCallback(() => cancel(), []),
		onPointerCancel: React.useCallback(() => cancel(), []),
		onPointerMove: React.useCallback(() => cancel(), []),
		shouldSuppressClick: React.useCallback(() => {
			if (firedRef.current) {
				firedRef.current = false;
				return true;
			}
			return false;
		}, [])
	};
}
//#endregion
export { useDataGridLongPress };
