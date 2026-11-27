import { Rect, XY } from "./model.js";
//#region src/core/snap.d.ts
/** Rounds a point to the nearest multiple of `grid`; returns it unchanged when `grid` is 0 or less. */
export declare function snapToGrid(p: XY, grid: number): XY;
/** One guide line to draw: vertical lines have an `x`, horizontal ones a `y`; `from`/`to` span the aligned boxes. */
export type Guide = {
  readonly axis: "x";
  readonly x: number;
  readonly from: number;
  readonly to: number;
} | {
  readonly axis: "y";
  readonly y: number;
  readonly from: number;
  readonly to: number;
};
/** Where alignment guides pull a dragged rect, and the guide lines to draw. */
export interface AlignResult {
  /** Correction to add to the moving rect's position. */
  readonly dx: number;
  readonly dy: number;
  readonly guides: readonly Guide[];
}
/**
 * Pulls `moving` onto the nearest edge or centre of any `other` box within `threshold`
 * (flow units), independently on each axis, and reports the guide lines to draw.
 */
export declare function alignGuides(moving: Rect, others: readonly Rect[], threshold: number): AlignResult;
//#endregion