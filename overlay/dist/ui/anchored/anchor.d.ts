import { RefObject } from "react";
//#region src/ui/anchored/anchor.d.ts
/**
 * A rectangle with no node behind it. The shape Floating UI calls a virtual
 * element: `getBoundingClientRect` is read live (viewport coordinates), so a
 * getter over moving data makes a moving anchor.
 */
export interface VirtualAnchor {
  getBoundingClientRect(): DOMRect;
}
/** Everything `anchor` accepts. A getter is re-read every time the anchor is resolved. */
export type AnchorTarget = Element | VirtualAnchor | RefObject<Element | null> | (() => Element | VirtualAnchor | null);
/** The element or virtual rectangle behind an anchor right now; null while a ref is unset or a getter returns null. */
export declare function resolveAnchor(target: AnchorTarget | null): Element | VirtualAnchor | null;
/** True for a real DOM element (positioned directly); false for a virtual rectangle (gets a ghost). */
export declare function isElementAnchor(anchor: Element | VirtualAnchor): anchor is Element;
/**
 * Builders for virtual anchors (O37). Each returns a `VirtualAnchor` whose rect
 * is read live, so a popover placed at a selection follows it when the page
 * scrolls.
 */
export declare const virtualAnchor: {
  /** A fixed viewport point, e.g. `fromPoint(event.clientX, event.clientY)` for a cursor popover. */
  readonly fromPoint: (x: number, y: number) => VirtualAnchor;
  /**
   * The current text selection's bounding box, or null when nothing is
   * selected. The range is captured now (a later selection change does not move
   * the popover) but its rect is read live, so scrolling keeps it attached.
   */
  readonly fromSelection: (selection?: Selection | null) => VirtualAnchor | null;
  /** Any rectangle source: a canvas node, a chart point, a cell in a virtualised grid. Called on every placement. */
  readonly fromRect: (getRect: () => DOMRect) => VirtualAnchor;
};
//#endregion