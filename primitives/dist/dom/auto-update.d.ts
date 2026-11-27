import { Cleanup } from "./positioner.js";
//#region src/dom/auto-update.d.ts
/** Which changes `autoUpdate` follows; each is on unless turned off. */
export interface AutoUpdateOptions {
  /** Follow scroll of the anchor's and the floating element's ancestors and the window (default true). */
  readonly ancestorScroll?: boolean;
  /** Follow resize of the window and the visual viewport (default true). */
  readonly ancestorResize?: boolean;
  /** Follow size changes of the anchor and the floating element (default true when `ResizeObserver` exists). */
  readonly elementResize?: boolean;
  /** Follow layout shifts that move the anchor without a scroll or resize (default true when `IntersectionObserver` exists). */
  readonly layoutShift?: boolean;
}
/** What an anchor may be: an element, or a virtual anchor (a pointer position) that names the element it belongs to. */
export interface VirtualAnchor {
  getBoundingClientRect(): {
    readonly x: number;
    readonly y: number;
    readonly width: number;
    readonly height: number;
    readonly top: number;
    readonly left: number;
    readonly right: number;
    readonly bottom: number;
  };
  /** The element the virtual anchor lives in; scroll ancestors and clipping are taken from it. */
  readonly contextElement?: Element | null;
}
/** What a popup can be anchored to: an element or a virtual anchor. */
export type AnchorTarget = Element | VirtualAnchor;
/** The element behind an anchor (the anchor itself, or a virtual anchor's context), or null. */
export declare function anchorElement(anchor: AnchorTarget): Element | null;
/** Parent in the composed tree: through a slot to its host's tree and out of a shadow root to its host. */
export declare function composedParent(node: Node): Node | null;
/** True for an element whose own scrollbars or clipping apply to its descendants. */
export declare function isOverflowElement(element: Element): boolean;
/** Every ancestor of `node` (composed tree) that clips or scrolls, nearest first, ending with the window. */
export declare function overflowAncestors(node: Node): (Element | Window)[];
/**
 * Calls `update` now and on every change that can move either box, at most once per animation frame.
 * Environments without `ResizeObserver` or `IntersectionObserver` (jsdom) skip those two sources.
 */
export declare function autoUpdate(anchor: AnchorTarget, floating: HTMLElement, update: () => void, options?: AutoUpdateOptions): Cleanup;
//#endregion