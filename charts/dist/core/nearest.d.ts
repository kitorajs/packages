//#region src/core/nearest.d.ts
/** The index in ascending `positions` closest to `target` (binary search); -1 for an empty list. */
export declare function nearestIndex(positions: readonly number[], target: number): number;
/** The index of the point nearest `(x, y)` within `radius` pixels, or -1; for scatter plots. */
export declare function nearestPoint(points: readonly {
  x: number;
  y: number;
}[], x: number, y: number, radius: number): number;
//#endregion