//#region src/core/virtual.d.ts
/** `offsets[i]` is the top of row `i`; the last entry is the total height (length = rows + 1). */
export declare function rowOffsets(count: number, heightOf: (index: number) => number): Float64Array;
/** The first row whose bottom is below `y` (the row at that pixel); `count` when `y` is past the end. */
export declare function rowAt(offsets: Float64Array, y: number): number;
/** Which rows to render: `[start, end)` as indexes into the full row list, and the spacer heights around them. */
export interface VirtualWindow {
  readonly start: number;
  readonly end: number;
  readonly before: number;
  readonly after: number;
}
/**
 * The rows visible between `scrollTop` and `scrollTop + viewport` (both in the
 * list's own coordinates: subtract where the list starts inside its scroller),
 * widened by `overscan` rows each way. Indexes are absolute, so a rendered row
 * keeps its real position for `aria-posinset`, the dnd index and keyboard moves.
 */
export declare function virtualWindow(offsets: Float64Array, scrollTop: number, viewport: number, overscan: number): VirtualWindow;
/** The scrollTop (list coordinates) that brings row `index` fully into a `viewport`-tall view, or null when it already is. */
export declare function scrollToRow(offsets: Float64Array, index: number, scrollTop: number, viewport: number): number | null;
//#endregion