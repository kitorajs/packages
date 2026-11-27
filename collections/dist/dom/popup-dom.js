import { POPUP_TREE_ATTR, insidePopupTree } from "@kitora/primitives/dom";
//#region src/dom/popup-dom.ts
/** The anchor's box in viewport pixels; a point is a zero-size box. */
function anchorRect(anchor) {
	if (anchor instanceof Element) return anchor.getBoundingClientRect();
	return {
		top: anchor.y,
		left: anchor.x,
		right: anchor.x,
		bottom: anchor.y,
		width: 0
	};
}
//#endregion
export { POPUP_TREE_ATTR, anchorRect, insidePopupTree };
