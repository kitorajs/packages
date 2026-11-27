import { isElementNode } from "./node-type.js";
//#region src/dom/popup-tree.ts
/** The attribute every popup of one tree carries; nested popups (submenus) share the value. */
const POPUP_TREE_ATTR = "data-popup-tree";
/**
* True when `target` is inside any popup of the tree `tree`. Compares attribute values instead of building a
* selector from the id: no escaping to get wrong, and no `CSS.escape` (an engine without a `CSS` global, such as
* jsdom, would throw on every press).
*/
function insidePopupTree(target, tree) {
	if (!isElementNode(target)) return false;
	for (let popup = target.closest(`[${POPUP_TREE_ATTR}]`); popup; popup = popup.parentElement?.closest(`[data-popup-tree]`) ?? null) if (popup.getAttribute("data-popup-tree") === tree) return true;
	return false;
}
//#endregion
export { POPUP_TREE_ATTR, insidePopupTree };
