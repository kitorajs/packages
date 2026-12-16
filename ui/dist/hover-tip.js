"use client";
import * as React from "react";
import { matchesFocusVisible } from "@kitora/primitives/dom";
//#region src/hover-tip.ts
/** How long the pointer rests on an element before its tip shows, in ms (the tooltip's own delay). */
const HOVER_TIP_DELAY_MS = 600;
/** Within this many ms of a tip closing, the next opens at once (a pointer moving along a toolbar). */
const HOVER_TIP_SKIP_MS = 300;
const kinds = /* @__PURE__ */ new Map();
const tip = {
	shown: null,
	pending: null,
	timer: void 0,
	closedAt: 0,
	detach: null
};
/** The innermost element any registered kind answers for, with its kind. */
function locate(target, cause) {
	let best = null;
	for (const kind of kinds.keys()) {
		const element = kind.find(target, cause);
		if (element && (best === null || best.element.contains(element))) best = {
			kind,
			element
		};
	}
	return best;
}
/** Hides the tip that shows, if any. */
function hideHoverTip() {
	clearTimeout(tip.timer);
	tip.pending = null;
	const shown = tip.shown;
	if (!shown) return;
	tip.shown = null;
	tip.closedAt = Date.now();
	shown.kind.hide(shown.element);
}
/** The element whose tip shows now, if any. */
function shownHoverTip() {
	return tip.shown?.element ?? null;
}
/** Hides the tip if it shows for `element` (an element about to unmount). */
function hideHoverTipFor(element) {
	if (element !== null && tip.shown?.element === element) hideHoverTip();
}
function open(kind, element, cause) {
	if (tip.shown?.element === element) return;
	hideHoverTip();
	if (!element.isConnected || !kinds.has(kind)) return;
	if (kind.show(element, cause)) tip.shown = {
		kind,
		element,
		cause
	};
}
function install(doc) {
	const onOver = (event) => {
		if (event.pointerType === "touch" || !(event.target instanceof Element)) return;
		const found = locate(event.target, "pointer");
		if (found !== null && (found.element === tip.shown?.element || found.element === tip.pending)) return;
		clearTimeout(tip.timer);
		tip.pending = found?.element ?? null;
		if (found === null) {
			if (tip.shown?.cause === "pointer") hideHoverTip();
			return;
		}
		const instant = tip.shown !== null || Date.now() - tip.closedAt < HOVER_TIP_SKIP_MS;
		tip.timer = setTimeout(() => {
			tip.pending = null;
			open(found.kind, found.element, "pointer");
		}, instant ? 0 : 600);
	};
	const onOut = (event) => {
		if (event.relatedTarget !== null) return;
		clearTimeout(tip.timer);
		tip.pending = null;
		if (tip.shown?.cause === "pointer") hideHoverTip();
	};
	const onFocusIn = (event) => {
		const target = event.target;
		const found = target instanceof Element && matchesFocusVisible(target) ? locate(target, "focus") : null;
		if (found) open(found.kind, found.element, "focus");
		else if (tip.shown?.cause === "focus") hideHoverTip();
	};
	const onFocusOut = () => {
		if (tip.shown?.cause === "focus") hideHoverTip();
	};
	const onDown = () => hideHoverTip();
	const onKey = (event) => {
		if (event.key === "Escape" || event.key === "Enter" || event.key === " ") hideHoverTip();
	};
	doc.addEventListener("pointerover", onOver, true);
	doc.addEventListener("pointerout", onOut, true);
	doc.addEventListener("pointerdown", onDown, true);
	doc.addEventListener("focusin", onFocusIn, true);
	doc.addEventListener("focusout", onFocusOut, true);
	doc.addEventListener("keydown", onKey, true);
	return () => {
		hideHoverTip();
		doc.removeEventListener("pointerover", onOver, true);
		doc.removeEventListener("pointerout", onOut, true);
		doc.removeEventListener("pointerdown", onDown, true);
		doc.removeEventListener("focusin", onFocusIn, true);
		doc.removeEventListener("focusout", onFocusOut, true);
		doc.removeEventListener("keydown", onKey, true);
	};
}
/**
* Registers `kind` until the returned release is called (the listener is installed while any kind is registered). For a
* part that registers from a ref callback instead of an effect (a row of a long list, where an effect each costs).
*/
function retainHoverTipKind(kind) {
	kinds.set(kind, (kinds.get(kind) ?? 0) + 1);
	if (tip.detach === null && typeof document !== "undefined") tip.detach = install(document);
	let released = false;
	return () => {
		if (released) return;
		released = true;
		const left = (kinds.get(kind) ?? 1) - 1;
		if (left > 0) kinds.set(kind, left);
		else {
			kinds.delete(kind);
			if (tip.shown?.kind === kind) hideHoverTip();
		}
		if (kinds.size === 0) {
			tip.detach?.();
			tip.detach = null;
		}
	};
}
/**
* Registers `kind` while the calling component is mounted (counted, so many components may register the same kind);
* the document listener is installed while any kind is registered. `enabled` false registers nothing.
*/
function useHoverTipKind(kind, enabled = true) {
	React.useEffect(() => enabled ? retainHoverTipKind(kind) : void 0, [kind, enabled]);
}
//#endregion
export { HOVER_TIP_DELAY_MS, hideHoverTip, hideHoverTipFor, retainHoverTipKind, shownHoverTip, useHoverTipKind };
