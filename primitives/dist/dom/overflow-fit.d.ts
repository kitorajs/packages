//#region src/dom/overflow-fit.d.ts
/** What `fitOverflow` needs: each item's size, the space available and how the overflow control is reserved. */
export interface OverflowFitInput {
  /** Each item's size along the axis, in order. */
  readonly sizes: readonly number[];
  /** The box's size along the axis. */
  readonly available: number;
  /** The space between two items (and between the last kept item and the overflow control). @default 0 */
  readonly gap?: number;
  /** The overflow control's size, reserved only when at least one item overflows. @default 0 */
  readonly reserve?: number;
  /**
   * Which end of the row gives way. `end` (the default) keeps the leading items and hides the trailing ones (a toolbar, a tag
   * list); `start` keeps the trailing items and hides the leading ones (a breadcrumb that keeps the current page). The count is
   * then of the trailing items kept. Logical, so it is the same arithmetic in right-to-left text.
   * @default "end"
   */
  readonly collapseFrom?: OverflowCollapseFrom;
  /** The most items kept even when more would fit; when it hides any, the overflow control's `reserve` is counted. */
  readonly maxVisible?: number;
}
/** Which end of a row of items gives way when they do not all fit. */
export type OverflowCollapseFrom = "start" | "end";
/**
 * How many items fit, counted from the end that stays (the leading items by default, the trailing ones with `collapseFrom: "start"`).
 * Every item fits when their sizes and gaps add up to `available` and `maxVisible` allows them all; otherwise the most items from the
 * kept end that fit beside the overflow control (`reserve`, plus a gap before it), never more than `maxVisible`. Items keep their order:
 * an item never skips ahead of one that overflowed, so the row and the overflow list together read in the source order. A sub-pixel
 * tolerance absorbs rounding in measured fractional sizes.
 */
export declare function fitOverflow({ sizes, available, gap, reserve, collapseFrom, maxVisible }: OverflowFitInput): number;
/** Along which side of the box items are laid out: `inline` (a row, widths; the same in right to left) or `block` (a column, heights). */
export type OverflowAxis = "inline" | "block";
/** Options for `observeOverflow`: the box, the measuring copies of the items, and the callback that gets the count that fits. */
export interface ObserveOverflowOptions {
  /** The box the items must fit in; its content size (without padding) is the space available. */
  readonly container: HTMLElement;
  /** The fully rendered measuring copies of the items, in order. */
  readonly items: () => readonly Element[];
  /** The measuring copy of the overflow control, if any. */
  readonly reserve?: () => Element | null;
  /** The element whose flex `gap` separates the items (usually the measuring row). Read from its computed style; 0 when unset. */
  readonly gapSource?: () => Element | null;
  readonly axis?: OverflowAxis;
  /** Which end gives way (see `fitOverflow`). @default "end" */
  readonly collapseFrom?: OverflowCollapseFrom;
  /** The most items kept (see `fitOverflow`). */
  readonly maxVisible?: number;
  /** Called with the fitted count on start and after every resize that changes it. */
  readonly onFit: (count: number) => void;
}
/**
 * Measures the items against the box now, and again whenever the box or any measuring copy resizes, calling `onFit` when the fitted count
 * changes. Returns a function that stops it. Without `ResizeObserver` (an old browser, a test) the first measure is the only one: the row
 * then shows what fitted at mount. The caller re-subscribes when its items change (the measuring copies are new nodes).
 */
export declare function observeOverflow({ container, items, reserve, gapSource, axis, collapseFrom, maxVisible, onFit }: ObserveOverflowOptions): () => void;
//#endregion