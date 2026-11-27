import { isModifierStroke } from "../core/keys.js";
import { isKeyEvent, strokeFromEvent } from "./stroke.js";
//#region src/dom/modality.ts
/** How the user is interacting. */
const MODALITIES = [
	"keyboard",
	"pointer",
	"virtual"
];
/** The attribute on `<html>` that carries the modality. */
const MODALITY_ATTR = "data-modality";
const trackers = /* @__PURE__ */ new WeakMap();
/** Events that mean "a pointer is in use". `mousedown` and `touchstart` cover engines without Pointer Events (and jsdom). */
const POINTER_EVENTS = [
	"pointerdown",
	"mousedown",
	"touchstart"
];
function startTracking(doc, writeAttribute) {
	const set = (next) => {
		if (writeAttribute) doc.documentElement.setAttribute(MODALITY_ATTR, next);
		if (shared.modality === next) return;
		shared.modality = next;
		for (const listener of shared.listeners) listener(next);
	};
	const onKey = (event) => {
		if (!isKeyEvent(event) || event.type !== "keydown") return;
		shared.sawInput = true;
		if (!isModifierStroke(strokeFromEvent(event))) set("keyboard");
	};
	const onPointer = () => {
		shared.sawInput = true;
		set("pointer");
	};
	const onClick = (event) => {
		const virtual = !shared.sawInput && "detail" in event && event.detail === 0;
		shared.sawInput = false;
		if (virtual) set("virtual");
	};
	const shared = {
		modality: "pointer",
		refs: 0,
		sawInput: false,
		listeners: /* @__PURE__ */ new Set(),
		dispose() {
			doc.removeEventListener("keydown", onKey, true);
			for (const type of POINTER_EVENTS) doc.removeEventListener(type, onPointer, true);
			doc.removeEventListener("click", onClick, true);
			if (writeAttribute) doc.documentElement.removeAttribute(MODALITY_ATTR);
		}
	};
	doc.addEventListener("keydown", onKey, true);
	for (const type of POINTER_EVENTS) doc.addEventListener(type, onPointer, {
		capture: true,
		passive: true
	});
	doc.addEventListener("click", onClick, true);
	if (writeAttribute) doc.documentElement.setAttribute(MODALITY_ATTR, shared.modality);
	return shared;
}
/**
* Tracks `doc`'s modality until `release` (K77). `attribute` (default true)
* writes `data-modality` on `<html>` (K76); the first tracker of a document
* decides it.
*/
function trackModality(doc, options = {}) {
	const shared = trackers.get(doc) ?? startTracking(doc, options.attribute ?? true);
	trackers.set(doc, shared);
	shared.refs++;
	let released = false;
	const mine = /* @__PURE__ */ new Set();
	return {
		current: () => shared.modality,
		subscribe(listener) {
			shared.listeners.add(listener);
			mine.add(listener);
			return () => {
				shared.listeners.delete(listener);
				mine.delete(listener);
			};
		},
		release() {
			if (released) return;
			released = true;
			for (const listener of mine) shared.listeners.delete(listener);
			shared.refs--;
			if (shared.refs > 0) return;
			shared.dispose();
			trackers.delete(doc);
		}
	};
}
//#endregion
export { MODALITIES, MODALITY_ATTR, trackModality };
