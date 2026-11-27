import { isComposing, watchComposition } from "./composition.js";
import { composedContains } from "./tabbable.js";
import { eventTargetElement } from "./node-type.js";
//#region src/dom/transient-popups.ts
const listening = /* @__PURE__ */ new WeakMap();
/** Escapes a part below the document already offered to the newest popup (`dismissNewestTransientPopup`). */
const offered = /* @__PURE__ */ new WeakSet();
function start(doc) {
	const popups = [];
	function onKeyDown(event) {
		if (event.key !== "Escape" || event.isComposing || isComposing(doc) || offered.has(event)) return;
		if (popups.at(-1)?.onEscape(event)) event.stopPropagation();
	}
	function onPointerDown(event) {
		const target = eventTargetElement(event);
		if (!target || !target.isConnected) return;
		for (const popup of popups.slice()) if (!popup.regions().some((region) => region != null && composedContains(region, target))) popup.onOutsidePress(event);
	}
	const stopComposition = watchComposition(doc);
	doc.addEventListener("keydown", onKeyDown);
	doc.addEventListener("pointerdown", onPointerDown, true);
	return {
		popups,
		stop: () => {
			stopComposition();
			doc.removeEventListener("keydown", onKeyDown);
			doc.removeEventListener("pointerdown", onPointerDown, true);
		}
	};
}
/** Registers an open transient popup (newest last). Returns the unregister. */
function attachTransientPopup(popup) {
	const doc = popup.document ?? document;
	let entry = listening.get(doc);
	if (!entry) {
		entry = start(doc);
		listening.set(doc, entry);
	}
	entry.popups.push(popup);
	const held = entry;
	return () => {
		const index = held.popups.indexOf(popup);
		if (index >= 0) held.popups.splice(index, 1);
		if (held.popups.length === 0) {
			held.stop();
			if (listening.get(doc) === held) listening.delete(doc);
		}
	};
}
/** Is any transient popup open in `doc`? A part that handles Escape below the document (a popover's React handler) lets the key travel up instead, so the popup closes first. */
function hasTransientPopup(doc) {
	return (listening.get(doc)?.popups.length ?? 0) > 0;
}
/**
* Offers an Escape to the newest open transient popup in `doc` before it reaches the document. A part that handles
* Escape below the document (a popover's React handler) calls this when a tooltip or preview card is open: the
* tooltip closes first, as it would from the document listener, and the part stops the key right there, so a
* handler between the part and the document never sees a key that only closed the tooltip. Returns true when a
* popup closed. The document listener skips an event offered here.
*/
function dismissNewestTransientPopup(doc, event) {
	const newest = listening.get(doc)?.popups.at(-1);
	if (!newest) return false;
	offered.add(event);
	return newest.onEscape(event);
}
//#endregion
export { attachTransientPopup, dismissNewestTransientPopup, hasTransientPopup };
