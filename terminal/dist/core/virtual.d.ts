//#region src/core/virtual.d.ts
/** Rows rendered beyond each edge of the viewport, so a fast scroll never shows a blank band. */
export declare const VIRTUAL_OVERSCAN_ROWS = 12;
/** How close to the bottom (in px) still counts as "at the bottom" for follow-tail decisions. */
export declare const STICK_TO_BOTTOM_SLACK_PX = 4;
/** Input to {@link virtualWindow}: the list size, row height and scroll position. */
export interface VirtualWindowInput {
  /** Total number of rows in the list. */
  readonly count: number;
  /** Height of one row in px; every row has the same height. */
  readonly rowHeight: number;
  /** The scroller's `scrollTop`. */
  readonly scrollTop: number;
  /** The scroller's visible height. */
  readonly viewportHeight: number;
  /** Extra rows above and below; defaults to {@link VIRTUAL_OVERSCAN_ROWS}. */
  readonly overscan?: number;
}
/** The rows to render for one scroll position, and where to place them. */
export interface VirtualWindow {
  /** First rendered row (inclusive). */
  readonly start: number;
  /** One past the last rendered row (exclusive). Equals `start` when the list is empty. */
  readonly end: number;
  /** Px offset of row `start` from the top of the content. */
  readonly offsetTop: number;
  /** Full content height in px (`count * rowHeight`). */
  readonly totalHeight: number;
}
/** The rows to render for one scroll position. Clamps every input, so a stale scrollTop after the list shrank still yields a valid window. */
export declare function virtualWindow({ count, rowHeight, scrollTop, viewportHeight, overscan }: VirtualWindowInput): VirtualWindow;
/** Whether a scroller is at (or within `slack` px of) its bottom; the follow-tail switch reads this. */
export declare function isAtBottom(scrollTop: number, scrollHeight: number, clientHeight: number, slack?: number): boolean;
/** The scrollTop that brings row `index` fully into view, or `undefined` when it already is. */
export declare function scrollTopForRow(index: number, rowHeight: number, scrollTop: number, viewportHeight: number): number | undefined;
//#endregion