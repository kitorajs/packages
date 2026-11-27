import { AnchorRect, PopupPoint } from "../core/placement.js";
import "../core/index.js";
import { POPUP_TREE_ATTR, insidePopupTree } from "@kitora/primitives/dom";
//#region src/dom/popup-dom.d.ts
/** The anchor's box in viewport pixels; a point is a zero-size box. */
export declare function anchorRect(anchor: Element | PopupPoint): AnchorRect;
//#endregion
export { POPUP_TREE_ATTR, insidePopupTree };