"use client";
import { composedContains } from "../dom/tabbable.js";
import { trapFocus } from "../dom/focus-trap.js";
import { useIsoLayoutEffect } from "./useIsoLayoutEffect.js";
import { useRef } from "react";
//#region src/react/focus-trap.ts
function resolveInitial(wanted) {
	if (typeof wanted === "function") return wanted();
	return wanted;
}
function resolveReturn(wanted) {
	if (typeof wanted === "function") return wanted();
	return wanted === false ? void 0 : wanted;
}
/** Traps focus in a mounted container while `enabled`: focuses inside, wraps Tab, and returns focus when it stops. Pass the layer to pause under a layer above it. */
function useFocusTrap(options) {
	const { enabled, container, trap = true, layer } = options;
	const latest = useRef(options);
	useIsoLayoutEffect(() => {
		latest.current = options;
	});
	useIsoLayoutEffect(() => {
		if (!enabled || !container) return void 0;
		return trapFocus({
			container,
			trap,
			isActive: layer ? () => layer.isTop() : void 0,
			contains: layer ? (node) => composedContains(container, node) || layer.contains(node) : void 0,
			accepts: (node) => latest.current.accepts?.(node) ?? false,
			acceptsEvent: layer ? (event) => layer.containsEvent(event) : void 0,
			initialFocus: latest.current.initialFocus === false ? false : () => resolveInitial(latest.current.initialFocus),
			returnFocus: latest.current.returnFocus === false ? false : () => resolveReturn(latest.current.returnFocus),
			returnFocusFallback: () => latest.current.returnFocusFallback?.()
		}).release;
	}, [
		enabled,
		container,
		trap,
		layer
	]);
}
//#endregion
export { useFocusTrap };
