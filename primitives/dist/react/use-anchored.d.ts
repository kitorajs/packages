import { AnchoredAlign, AnchoredSideRequest } from "../core/placement-geometry.js";
import { AnchorTarget, AutoUpdateOptions } from "../dom/auto-update.js";
import { AnchoredDomOptions, AnchoredDomResult } from "../dom/anchored-position.js";
import { CSSProperties } from "react";
//#region src/react/use-anchored.d.ts
/** What `useAnchored` takes: the placement options, the anchor, and when to re-run the positioning. */
export interface UseAnchoredOptions extends AnchoredDomOptions {
  /** True while the popup is mounted and should be kept in place; false stops all work. Default true. */
  readonly enabled?: boolean;
  /** The anchor, when it is not the element passed to `setAnchor`: an element, a virtual anchor (a pointer position), or a function returning one. */
  readonly anchor?: AnchorTarget | (() => AnchorTarget | null) | null;
  /** Which changes re-run the positioning; by default all (scroll, resize, element resize, layout shift). */
  readonly autoUpdate?: AutoUpdateOptions | false;
  /**
   * Base UI's `lazyFlip`: once the popup is placed, the side it settled on becomes the side it starts from, so it flips back lazily (when
   * that side no longer fits) instead of eagerly (as soon as the requested side fits again). For a popup whose size changes while open,
   * such as a filtered list. The lock resets when the popup closes. @default false
   */
  readonly lazyFlip?: boolean;
}
/** The props a Positioner part spreads on its element. */
export interface AnchoredPositionerProps {
  /** The element's position: `position`, `left`, `top`, `transform` (and `opacity: 0` until the first measurement). */
  readonly style: CSSProperties;
  /** The side the popup was placed on. */
  readonly "data-side": AnchoredSideRequest;
  /** The alignment the popup was placed with. */
  readonly "data-align": AnchoredAlign;
  /** Present while the anchor is clipped out of view. */
  readonly "data-anchor-hidden"?: "";
}
/** What `useAnchored` returns: the ref callbacks, the props for the positioner and the arrow, and the placement. */
export interface UseAnchoredReturn {
  /** Ref callback for the trigger (skip it when `anchor` is passed). */
  readonly setAnchor: (element: AnchorTarget | null) => void;
  /** Ref callback for the popup's outer element. */
  readonly setFloating: (element: HTMLElement | null) => void;
  /** Ref callback for the arrow element, when there is one. */
  readonly setArrow: (element: HTMLElement | null) => void;
  readonly positionerProps: AnchoredPositionerProps;
  /** `position: absolute`, `top` and `left` for the arrow; empty until measured and when there is no arrow. */
  readonly arrowStyle: CSSProperties;
  /** True when the arrow cannot point at the anchor's center. */
  readonly arrowUncentered: boolean;
  readonly side: AnchoredSideRequest;
  readonly align: AnchoredAlign;
  readonly anchorHidden: boolean;
  /** False until the first measurement, so a caller can keep the popup out of the accessibility tree and animations until it is placed. */
  readonly isPositioned: boolean;
  /** Measures and places now, synchronously. */
  readonly update: () => void;
  /** The last measurement, or null before the first. */
  readonly result: AnchoredDomResult | null;
}
/** Places a popup against its anchor and keeps it there, writing Base UI's positioner contract (`data-side`, `data-align`, the `--available-*` and `--anchor-*` variables). */
export declare function useAnchored(options?: UseAnchoredOptions): UseAnchoredReturn;
//#endregion