import { AnchoredAlign, AnchoredPlacement, AnchoredSide, AnchoredSideRequest, PlacementPadding, PlacementRect, PlacementSize } from "./placement-geometry.js";
//#region src/core/position.d.ts
/** What a function-valued `sideOffset` / `alignOffset` is told about the placement it is offsetting. */
export interface AnchoredOffsetData {
  readonly side: AnchoredSideRequest;
  readonly align: AnchoredAlign;
  readonly anchor: PlacementSize;
  readonly positioner: PlacementSize;
}
/** How the popup reacts to leaving the collision rectangle on the side axis or the alignment axis. */
export type CollisionAvoidanceMode = "flip" | "shift" | "none";
/** How `computeAnchoredPosition` keeps the popup inside the collision rectangle, per axis. */
export interface CollisionAvoidance {
  /** On the side axis: `flip` to the opposite side (default), `shift` along the side (a context menu), or `none`. */
  readonly side?: CollisionAvoidanceMode;
  /** On the alignment axis: `flip` the alignment (default), `shift` into view, or `none`. */
  readonly align?: CollisionAvoidanceMode;
  /** Which side of the anchor flip tries first when it leaves the main axis: `end` (default), `start` or `none`. */
  readonly fallbackAxisSide?: "start" | "end" | "none";
}
/** The arrow's box; omit for a popup without one. */
export type AnchoredArrowSize = PlacementSize;
/** What `computeAnchoredPosition` needs: the anchor and popup boxes, the placement, offsets, collision rules and an optional arrow. */
export interface AnchoredPositionOptions {
  /** The anchor's box. */
  readonly anchor: PlacementRect;
  /** The popup's natural size. */
  readonly floating: PlacementSize;
  /** The collision rectangle for flip, shift and size: the popup's clipping ancestors intersected with the viewport. */
  readonly boundary: PlacementRect;
  /** Shift's own collision rectangle when it differs (shifting across the side axis uses the layout viewport); default `boundary`. */
  readonly shiftBoundary?: PlacementRect;
  /** The anchor's clipping rectangle, for hide detection; default `boundary`. */
  readonly referenceBoundary?: PlacementRect;
  /** Default `bottom`. `inline-start` / `inline-end` follow `rtl`. */
  readonly side?: AnchoredSideRequest;
  /**
   * `lazyFlip`'s lock (Base UI's `mountSide`): the physical side the pipeline STARTS from instead of the requested one, so a popup that
   * already flipped to it keeps it until it no longer fits there and flips back lazily instead of eagerly. The collision padding's
   * bias toward the requested side, and `dataSide`'s logical naming, still follow `side`.
   */
  readonly lockedSide?: AnchoredSide;
  /**
   * `adaptiveOrigin`: the size of the popup's offset parent (the visual viewport for `fixed`, the page for an unpositioned `absolute`
   * popup). When given, the result's `origin` expresses the coordinates from the far edge for a popup on the `left` or `top` side, so a
   * popup that resizes while it transitions grows toward its anchor and its `transform-origin` stays right. Omit for plain `left` / `top`.
   */
  readonly adaptiveOrigin?: PlacementSize | null;
  /** Default `center`. */
  readonly align?: AnchoredAlign;
  /** Gap between anchor and popup in px (default 0). */
  readonly sideOffset?: number | ((data: AnchoredOffsetData) => number);
  /** Shift along the anchor's edge in px (default 0); for `end` it moves toward the start, as in Base UI. */
  readonly alignOffset?: number | ((data: AnchoredOffsetData) => number);
  /** Right-to-left line direction: `start` is the right edge of a top or bottom placement, and logical sides swap. */
  readonly rtl?: boolean;
  /** Space kept from the collision rectangle's edges (default 5). */
  readonly collisionPadding?: number | Partial<PlacementPadding>;
  readonly collisionAvoidance?: CollisionAvoidance;
  /** Placements flip tries, in order, after the requested one (default: the opposite alignment, the opposite side, its opposite alignment). */
  readonly fallbackPlacements?: readonly AnchoredPlacement[];
  /** Keep the popup glued to its anchor's edge while the anchor scrolls away instead of limiting the shift. */
  readonly sticky?: boolean;
  /** Also shift on the side axis, so a popup can slide over its anchor (a context menu at the screen edge). */
  readonly shiftCrossAxis?: boolean;
  /** The arrow's size; the arrow position is part of the result. Omit when there is no arrow. */
  readonly arrow?: AnchoredArrowSize | null;
  /** Space kept between the arrow and the popup's corners (default 5). */
  readonly arrowPadding?: number;
  /** Pixels between the popup's border box and its client box (borders and scrollbars), per axis; default 0. */
  readonly floatingClientInset?: PlacementSize;
  /** True when the anchor has no layout box (`display: none`, detached), which hides the popup; default: the anchor rectangle is all zeros. */
  readonly anchorHasNoBox?: boolean;
  /** Device pixel ratio the anchor size is snapped to (default 1). */
  readonly devicePixelRatio?: number;
  /**
   * Called with the room the popup has; returns the popup's size once it has been limited to it (the DOM
   * layer writes `--available-width` / `--available-height`, lets the browser lay the popup out and measures
   * it). When the size differs from the current one the pipeline runs again with the new size.
   */
  readonly measureFloating?: (available: {
    readonly width: number;
    readonly height: number;
  }) => PlacementSize;
}
/** The arrow's offset along the alignment axis; only the axis of the rendered placement is set. */
export interface AnchoredArrowPosition {
  readonly x: number | undefined;
  readonly y: number | undefined;
  /** How far the arrow is from pointing at the anchor's center (0 when centered). */
  readonly centerOffset: number;
}
/** Where `computeAnchoredPosition` puts the popup: its corner, the placement it settled on, and the arrow and size data. */
export interface AnchoredPositionResult {
  /** The popup's top-left corner. */
  readonly x: number;
  readonly y: number;
  /** The rendered placement (after flipping). */
  readonly placement: AnchoredPlacement;
  /** The rendered side, physical. */
  readonly side: AnchoredSide;
  /** The rendered side as `data-side` reports it (`inline-start` / `inline-end` when asked logically). */
  readonly dataSide: AnchoredSideRequest;
  readonly align: AnchoredAlign;
  /** The popup's final size (differs from the input when `measureFloating` found it limited). */
  readonly floating: PlacementSize;
  /** Room the popup has against the collision rectangle, for `--available-width` / `--available-height`. */
  readonly availableWidth: number;
  readonly availableHeight: number;
  /** The anchor's size snapped to device pixels, for `--anchor-width` / `--anchor-height`. */
  readonly anchorWidth: number;
  readonly anchorHeight: number;
  /** CSS `transform-origin` pointing at the anchor, for `--transform-origin`. */
  readonly transformOrigin: string;
  /** Null when the popup has no arrow. */
  readonly arrow: AnchoredArrowPosition | null;
  /** False when the arrow cannot point at the anchor's center (`data-uncentered`). */
  readonly arrowCentered: boolean;
  /** The anchor is clipped away entirely, or has no box: `data-anchor-hidden`. */
  readonly anchorHidden: boolean;
  /** The popup left its anchor's clipping area (it escaped a scroll container the anchor sits in). */
  readonly escaped: boolean;
  /** How far shift moved the popup from its placed position. */
  readonly shifted: {
    readonly x: number;
    readonly y: number;
  };
  /** How many times the pipeline ran from the top (1 = no flip, resize or arrow nudge). */
  readonly passes: number;
  /** Where to write the coordinates: `left` / `top` unless `adaptiveOrigin` moved them to `right` / `bottom` (see `adaptiveOriginOf`). */
  readonly origin: AdaptiveOrigin;
}
/** The CSS properties a popup's coordinates are written to, and the values for them. */
export interface AdaptiveOrigin {
  readonly sideX: "left" | "right";
  readonly sideY: "top" | "bottom";
  readonly x: number;
  readonly y: number;
}
/** `adaptiveOrigin` off: the coordinates as they are, from the top-left corner. */
export declare function defaultOrigin(x: number, y: number): AdaptiveOrigin;
/**
 * Base UI's `adaptiveOrigin` middleware: for a popup on the `left` side the horizontal coordinate becomes the distance from the offset
 * parent's right edge, for a popup on the `top` side the vertical one the distance from its bottom edge. A popup that changes size
 * (a viewport morphing between two triggers' content) then keeps its edge that faces the anchor in place and grows away from it.
 */
export declare function adaptiveOriginOf(x: number, y: number, placement: AnchoredPlacement, floating: PlacementSize, offsetParent: PlacementSize): AdaptiveOrigin;
/**
 * Computes the popup's position. Pure: the same options always give the same result.
 *
 * Matches Base UI 1.4.1's `useAnchorPositioning` configured with `positionMethod: "absolute"` and the
 * default `collisionAvoidance`. `lockedSide` is its `lazyFlip` (the side the last placement settled on becomes the starting
 * placement) and `adaptiveOrigin` its `adaptiveOrigin` middleware; both default to off.
 */
export declare function computeAnchoredPosition(options: AnchoredPositionOptions): AnchoredPositionResult;
//#endregion