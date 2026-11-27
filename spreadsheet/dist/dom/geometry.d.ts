//#region src/dom/geometry.d.ts
/** Height of the column-letter header row, px. */
export declare const HEADER_HEIGHT = 24;
/** Width of the row-number gutter, px (fits "10000"). */
export declare const GUTTER_WIDTH = 48;
/** Extra rows and columns rendered past each edge, so fast scrolling never shows blank strips. */
export declare const OVERSCAN_ROWS = 6;
/** Extra columns rendered past each edge, so fast scrolling never shows blank strips. */
export declare const OVERSCAN_COLS = 2;
/** `lefts[c]` is column c's left edge from the first column; `lefts[cols]` is the total width. */
export declare function columnLefts(widths: readonly number[]): number[];
/** The column whose span contains `x` (clamped to the sheet). */
export declare function columnAt(lefts: readonly number[], x: number): number;
/** The visible slice of a sheet: inclusive first/last row and column in the scrolling area. */
export interface Viewport {
  readonly r0: number;
  readonly r1: number;
  readonly c0: number;
  readonly c1: number;
}
/** Whether two viewports cover the same rows and columns. */
export declare function sameViewport(a: Viewport, b: Viewport): boolean;
/**
 * Rows and columns of the scrolling (non-frozen) area on screen for a scroll position,
 * widened by the overscan. Frozen rows/columns are always rendered, so they are excluded.
 */
export declare function visibleWindow(opts: {
  readonly scrollTop: number;
  readonly scrollLeft: number;
  readonly width: number;
  readonly height: number;
  readonly rowHeight: number;
  readonly rows: number;
  readonly lefts: readonly number[];
  readonly freezeRows: number;
  readonly freezeCols: number;
}): Viewport;
//#endregion