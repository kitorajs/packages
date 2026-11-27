//#region src/dom/popup-tree.d.ts
/** The attribute every popup of one tree carries; nested popups (submenus) share the value. */
export declare const POPUP_TREE_ATTR = "data-popup-tree";
/**
 * True when `target` is inside any popup of the tree `tree`. Compares attribute values instead of building a
 * selector from the id: no escaping to get wrong, and no `CSS.escape` (an engine without a `CSS` global, such as
 * jsdom, would throw on every press).
 */
export declare function insidePopupTree(target: EventTarget | null, tree: string): boolean;
//#endregion