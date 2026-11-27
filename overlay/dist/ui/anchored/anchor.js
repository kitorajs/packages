//#region src/ui/anchored/anchor.ts
function isRefObject(target) {
	return typeof target === "object" && "current" in target;
}
/** The element or virtual rectangle behind an anchor right now; null while a ref is unset or a getter returns null. */
function resolveAnchor(target) {
	if (target === null) return null;
	if (typeof target === "function") return target();
	if (isRefObject(target)) return target.current;
	return target;
}
/** True for a real DOM element (positioned directly); false for a virtual rectangle (gets a ghost). */
function isElementAnchor(anchor) {
	return typeof Element !== "undefined" && anchor instanceof Element;
}
/** A zero-size rectangle at a viewport point; what a cursor or a touch anchors to. */
function pointRect(x, y) {
	return new DOMRect(x, y, 0, 0);
}
/** The empty rectangle a collapsed or missing selection reports; anchoring to it would place at (0,0). */
function isEmptyRect(rect) {
	return rect.width === 0 && rect.height === 0 && rect.x === 0 && rect.y === 0;
}
/**
* Builders for virtual anchors (O37). Each returns a `VirtualAnchor` whose rect
* is read live, so a popover placed at a selection follows it when the page
* scrolls.
*/
const virtualAnchor = {
	/** A fixed viewport point, e.g. `fromPoint(event.clientX, event.clientY)` for a cursor popover. */
	fromPoint(x, y) {
		return { getBoundingClientRect: () => pointRect(x, y) };
	},
	/**
	* The current text selection's bounding box, or null when nothing is
	* selected. The range is captured now (a later selection change does not move
	* the popover) but its rect is read live, so scrolling keeps it attached.
	*/
	fromSelection(selection = typeof window === "undefined" ? null : window.getSelection()) {
		if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
		const range = selection.getRangeAt(0).cloneRange();
		if (isEmptyRect(range.getBoundingClientRect())) return null;
		return { getBoundingClientRect: () => range.getBoundingClientRect() };
	},
	/** Any rectangle source: a canvas node, a chart point, a cell in a virtualised grid. Called on every placement. */
	fromRect(getRect) {
		return { getBoundingClientRect: getRect };
	}
};
//#endregion
export { isElementAnchor, resolveAnchor, virtualAnchor };
