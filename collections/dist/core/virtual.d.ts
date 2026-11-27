//#region src/core/virtual.d.ts
/** Where rows sit along the scroll axis. Offsets are in px from the top of the content. */
export interface VirtualLayout {
  readonly count: number;
  /** Height of all rows together. */
  readonly total: number;
  /** Top of row `index` (`index === count` gives `total`). */
  readonly offsetOf: (index: number) => number;
  readonly sizeOf: (index: number) => number;
  /** The row covering `offset` (clamped to the first / last row); -1 when there are no rows. */
  readonly indexAt: (offset: number) => number;
}
/** A layout where every row is `rowHeight` px. */
export declare function fixedLayout(count: number, rowHeight: number): VirtualLayout;
/**
 * A layout of variable-height rows: `measured` heights where known, else
 * `estimate(index)`. Built as one prefix-sum array (O(count), fine for 100k
 * rows) and searched in O(log count).
 */
export declare function measuredLayout(count: number, estimate: (index: number) => number, measured?: ReadonlyMap<number, number>): VirtualLayout;
/** Input to `virtualRange`: the row count, row height, scroll position and viewport. */
export interface VirtualInput {
  /** How many rows the list has. */
  readonly count: number;
  /** Row height in px. */
  readonly rowHeight: number;
  /** The scroller's current scroll offset in px. */
  readonly scrollTop: number;
  /** Visible height of the scroller in px. */
  readonly viewport: number;
  /** Extra rows above and below the visible ones. @default 6 */
  readonly overscan?: number;
}
/** The mounted slice of a virtual list and the spacer heights around it. */
export interface VirtualRange {
  /** First mounted row (inclusive). */
  readonly start: number;
  /** The row after the last mounted one (exclusive end). */
  readonly end: number;
  /** Space before the first mounted row, in px. */
  readonly before: number;
  /** Space after the last mounted row, in px. */
  readonly after: number;
  /** Height of all the rows together, in px. */
  readonly total: number;
}
/** Rows above and below the viewport mounted ahead of scrolling. */
export declare const DEFAULT_OVERSCAN = 6;
/** The largest useful scrollTop: the content's end aligned with the viewport's end. */
export declare function maxScrollTop(total: number, viewport: number): number;
/**
 * The mounted slice of `layout` for a scroll position. A scrollTop past the
 * end (a list that just shrank) is clamped, so the last rows stay mounted
 * instead of an empty window.
 */
export declare function rangeOf(layout: VirtualLayout, scrollTop: number, viewport: number, overscan?: number): VirtualRange;
/** The mounted slice for a scroll position, fixed row heights. */
export declare function virtualRange({ count, rowHeight, scrollTop, viewport, overscan }: VirtualInput): VirtualRange;
/** Where `scrollToIndex` puts the row: its top at the viewport's top, centred, its bottom at the viewport's bottom, or the least scroll that shows it (`auto`). */
export declare const SCROLL_ALIGNS: readonly ["start", "center", "end", "auto"];
/** Where `scrollToIndex` puts the row: `start`, `center`, `end` or `auto`. */
export type ScrollAlign = (typeof SCROLL_ALIGNS)[number];
/**
 * The scrollTop that shows row `index` (clamped to the rows) with `align`,
 * clamped to the scrollable range. `auto` returns the current scrollTop when
 * the row is already fully visible. With no rows it is 0.
 */
export declare function scrollOffsetFor(layout: VirtualLayout, index: number, align: ScrollAlign, scrollTop: number, viewport: number): number;
/** The scrollTop that brings row `index` fully into view, or null when it already is (fixed heights; the roving source's scroll-follow). */
export declare function scrollToReveal(index: number, rowHeight: number, scrollTop: number, viewport: number): number | null;
/** A row whose height changed: from its previous size in the layout to its newly measured one. */
export interface SizeChange {
  readonly index: number;
  readonly from: number;
  readonly to: number;
}
/**
 * How far to move `scrollTop` so the rows on screen stay put when rows change height: the sum of the
 * changes of rows that START above the viewport's top (`layout` is the layout BEFORE the changes).
 * A row starting at or below the top only pushes content below it, so it needs no correction; at the
 * very top (`scrollTop` 0) nothing is anchored, and growth below is the reader's to see.
 */
export declare function anchorShift(layout: VirtualLayout, scrollTop: number, changes: readonly SizeChange[]): number;
//#endregion