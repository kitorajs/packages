//#region src/core/bottom-nav.d.ts
/** The bar's height above the safe area, px: one 56 px row of items (each at least 48 px tall) plus its 1 px top border. */
export declare const BOTTOM_NAV_HEIGHT_PX = 57;
/** How far the page must move in one direction before the bar hides or comes back, px: absorbs jitter and momentum bounce. */
export declare const BOTTOM_NAV_SCROLL_THRESHOLD_PX = 8;
/** One scroll step's facts, the input of {@link nextBottomNavScroll}. */
export interface BottomNavScrollInput {
  /** Whether the bar is hidden now. */
  readonly hidden: boolean;
  /** The scroll offset where the current run of scrolling started (the last offset the decision changed or confirmed at). */
  readonly anchor: number;
  /** The scroll offset now. */
  readonly top: number;
  /** The largest scroll offset (scroll height minus client height). */
  readonly maxTop: number;
  /** Focus is inside the bar: it never hides while a keyboard user is on it. */
  readonly focused: boolean;
  /** @default BOTTOM_NAV_SCROLL_THRESHOLD_PX */
  readonly threshold?: number;
}
/** The bar's state after a scroll step; feed it back as the next step's `hidden` and `anchor`. */
export interface BottomNavScrollState {
  /** Whether the bar is hidden. */
  readonly hidden: boolean;
  /** The scroll offset the next run of scrolling is measured from. */
  readonly anchor: number;
}
/**
 * The bar's next state for one scroll step: shown while focused, at the top and at the end; hidden once the page has moved down by more
 * than `threshold` since the anchor, shown again once it has moved up by more than it; otherwise unchanged (and the anchor kept, so
 * slow scrolling still adds up).
 */
export declare function nextBottomNavScroll({ hidden, anchor, top, maxTop, focused, threshold }: BottomNavScrollInput): BottomNavScrollState;
//#endregion