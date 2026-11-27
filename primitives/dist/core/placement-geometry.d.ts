//#region src/core/placement-geometry.d.ts
/** The four physical sides of an anchor a popup can sit on. */
export declare const ANCHORED_SIDES: readonly ["top", "right", "bottom", "left"];
/** One of `ANCHORED_SIDES`: the side of the anchor the popup sits on. */
export type AnchoredSide = (typeof ANCHORED_SIDES)[number];
/** Alignment along the anchor's edge; `center` is the absence of an alignment suffix in a placement. */
export declare const ANCHORED_ALIGNS: readonly ["start", "center", "end"];
/** One of `ANCHORED_ALIGNS`: where the popup lines up along the anchor's edge. */
export type AnchoredAlign = (typeof ANCHORED_ALIGNS)[number];
type EdgeAlign = Exclude<AnchoredAlign, "center">;
/** One of the 12 placements: a side, optionally followed by `-start` or `-end` (`bottom`, `bottom-start`, `left-end`). */
export type AnchoredPlacement = AnchoredSide | `${AnchoredSide}-${EdgeAlign}`;
/** All 12 placements, side-major (the order of `ANCHORED_SIDES`, then center, start, end). */
export declare const ANCHORED_PLACEMENTS: readonly AnchoredPlacement[];
/** A side as a caller may ask for it: physical, or logical (`inline-start` / `inline-end` follow the writing direction). */
export type AnchoredSideRequest = AnchoredSide | "inline-start" | "inline-end";
/** A rectangle in any one coordinate space (viewport pixels, or relative to a containing block). */
export interface PlacementRect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}
/** A width and a height, in px. */
export interface PlacementSize {
  readonly width: number;
  readonly height: number;
}
/** Space kept between the popup and each edge of the collision rectangle. */
export interface PlacementPadding {
  readonly top: number;
  readonly right: number;
  readonly bottom: number;
  readonly left: number;
}
/** The side of a placement. */
export declare function sideOf(placement: AnchoredPlacement): AnchoredSide;
/** The alignment of a placement; `center` when it has none. */
export declare function alignOf(placement: AnchoredPlacement): AnchoredAlign;
/** The placement for a side and alignment. */
export declare function placementOf(side: AnchoredSide, align: AnchoredAlign): AnchoredPlacement;
/** The placement on the opposite side with the same alignment (`top-start` → `bottom-start`). */
export declare function oppositePlacement(placement: AnchoredPlacement): AnchoredPlacement;
/** The side of a rendered placement as `data-side` reports it: `inline-start` / `inline-end` when the caller asked logically. */
export declare function logicalSide(requested: AnchoredSideRequest, rendered: AnchoredSide, rtl: boolean): AnchoredSideRequest;
/** The physical side a request means in the given writing direction. */
export declare function physicalSide(requested: AnchoredSideRequest, rtl: boolean): AnchoredSide;
/** A number or a partial per-edge padding as a full per-edge padding. */
export declare function toPadding(padding: number | Partial<PlacementPadding> | undefined, fallback?: number): PlacementPadding;
/** Both rectangles' overlap; a zero-size rectangle at the first one's origin when they do not overlap. */
export declare function intersectRects(a: PlacementRect, b: PlacementRect): PlacementRect;
/** How far `rect` crosses each edge of `boundary`: positive = overflowing by that many pixels, negative = room left, 0 = flush. `padding` shrinks the boundary. */
export declare function overflowOf(rect: PlacementRect, boundary: PlacementRect, padding: PlacementPadding): PlacementPadding;
//#endregion
export {};