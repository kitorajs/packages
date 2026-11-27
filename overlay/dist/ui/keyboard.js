"use client";
import { useSyncExternalStore } from "react";
//#region src/ui/keyboard.ts
/** How far the keyboard (or any bottom chrome) reaches up into the layout viewport, in px. */
const KEYBOARD_INSET_VAR = "--overlay-keyboard-inset";
/** How far the visual viewport is panned down from the layout viewport's top (iOS scrolls it to reveal a focused input), in px. */
const VIEWPORT_TOP_VAR = "--overlay-viewport-top";
/** Nothing hidden: the value before the first measurement, on the server, and while the surface is inactive. */
const NO_INSETS = {
	top: 0,
	bottom: 0
};
/**
* Pure: the insets for a layout viewport of `layoutHeight` px, the visual
* viewport, and the VirtualKeyboard rect height (0 when absent or not
* overlaying). Rounded to whole px so sub-pixel zoom noise never re-renders;
* never negative (pinch-zoom makes the visual viewport SMALLER without a
* keyboard, which is why a zoomed page still reports an inset — harmless, the
* sheet just sits at the visible bottom).
*/
function viewportInsets(layoutHeight, vv, keyboardRectHeight = 0) {
	const top = vv ? Math.max(0, Math.round(vv.offsetTop)) : 0;
	const fromViewport = vv ? Math.max(0, Math.round(layoutHeight - vv.height - vv.offsetTop)) : 0;
	return {
		top,
		bottom: Math.max(fromViewport, Math.round(keyboardRectHeight))
	};
}
function isVirtualKeyboard(v) {
	return typeof v === "object" && v !== null && "boundingRect" in v && "overlaysContent" in v && "addEventListener" in v;
}
/** Chromium's `navigator.virtualKeyboard` when present (not in the TS DOM lib, hence the guard). */
function virtualKeyboard() {
	if (typeof navigator === "undefined" || !("virtualKeyboard" in navigator)) return null;
	const vk = navigator.virtualKeyboard;
	return isVirtualKeyboard(vk) ? vk : null;
}
/** Snapshot as a primitive string (`useSyncExternalStore` compares with `Object.is`). */
function read() {
	if (typeof window === "undefined") return SERVER;
	const vk = virtualKeyboard();
	const i = viewportInsets(window.innerHeight, window.visualViewport ?? null, vk?.overlaysContent ? vk.boundingRect.height : 0);
	return `${i.top},${i.bottom}`;
}
const SERVER = "0,0";
function subscribe(onChange) {
	const vv = window.visualViewport;
	const vk = virtualKeyboard();
	vv?.addEventListener("resize", onChange);
	vv?.addEventListener("scroll", onChange);
	vk?.addEventListener("geometrychange", onChange);
	return () => {
		vv?.removeEventListener("resize", onChange);
		vv?.removeEventListener("scroll", onChange);
		vk?.removeEventListener("geometrychange", onChange);
	};
}
const noSubscribe = () => () => {};
const server = () => SERVER;
/**
* The current insets while `active` (an open modal surface); `NO_INSETS`
* otherwise and on the server, so closed overlays add no listeners.
*/
function useViewportInsets(active) {
	const [top = 0, bottom = 0] = useSyncExternalStore(active ? subscribe : noSubscribe, active ? read : server, server).split(",").map(Number);
	return {
		top,
		bottom
	};
}
/** The two CSS variables as an inline style fragment (spread into the surface's style). */
function insetVars(i) {
	return {
		[KEYBOARD_INSET_VAR]: `${i.bottom}px`,
		[VIEWPORT_TOP_VAR]: `${i.top}px`
	};
}
//#endregion
export { KEYBOARD_INSET_VAR, NO_INSETS, VIEWPORT_TOP_VAR, insetVars, useViewportInsets, viewportInsets };
