import { Point, Rect } from "../core/geometry.js";
//#region src/dom/measure.d.ts
/** True when `el` can scroll its own content (overflow auto / scroll / overlay on either axis). */
export declare function isScrollContainer(el: Element): boolean;
/** The document's scroller: `document.scrollingElement`, else the root element. */
export declare function documentScroller(): Element;
/**
 * The scroll containers that move `el` when they scroll, innermost first,
 * ending with the document scroller unless a fixed ancestor detaches it.
 * `unstable` is true when a sticky element sits on the way.
 */
export declare function scrollChain(el: Element): {
  readonly scrollers: readonly Element[];
  readonly unstable: boolean;
};
/** A plain-object copy of a DOMRect, so cached rects never alias a live object. */
export declare function toRect(r: DOMRectReadOnly): Rect;
/**
 * Rendered size over layout size (D87): 1 normally, 0.5 under an ancestor's
 * `transform: scale(0.5)` or `zoom`. Pointer deltas are viewport pixels, so a
 * preview positioned in the element's own coordinates divides by this.
 * Elements without a layout box (SVG) report 1.
 */
export declare function scaleOf(el: Element): number;
/** A viewport-pixel offset converted to the element's own pixels (D87): divide by its scale. */
export declare function localOffset(offset: Point, scale: number): Point;
/** How far outside the viewport, as a share of its size, an element still counts as "near" and is measured (D101). */
export declare const LAZY_MARGIN = "50%";
/** `createMeasurer` options. */
export interface MeasurerOptions {
  /** Called when an element's cached rect went stale mid-drag (resize, or it came near the viewport): re-read it. */
  readonly onStale?: (el: Element) => void;
  /** Turns lazy measurement off: every registered element is measured at pickup. Default on where IntersectionObserver exists. */
  readonly lazy?: boolean;
}
/** The measurer one dom dnd instance owns. */
export interface Measurer {
  /** Starts watching an element (visibility for lazy measurement); returns the unwatch. */
  watch(el: Element): () => void;
  /**
   * Starts a fresh drag generation: forget every cached rect and observe sizes.
   * `lazy: false` measures far-away elements too: a keyboard drag steers to
   * targets by id, so an off-screen target must still have a rect.
   */
  begin(options?: {
    readonly lazy?: boolean;
  }): void;
  /** Ends the drag generation: drop the cache and stop the size observer. */
  end(): void;
  /** The element's current viewport rect: measured once per drag, scroll-corrected afterwards; null when lazily skipped or detached. */
  rectOf(el: Element): Rect | null;
  /** The element's scale at pickup (D87); 1 when it was never measured. */
  scaleFor(el: Element): number;
  /** Forgets every cached rect of the current drag, so the next reads measure again (the layout changed under it). */
  invalidate(): void;
  /** How many real layout reads (getBoundingClientRect) this generation made; the D101 tests and the bench read it. */
  readonly reads: number;
  destroy(): void;
}
/** The measurer (see the file header). Safe to create on a server: it then never measures. */
export declare function createMeasurer(options?: MeasurerOptions): Measurer;
//#endregion