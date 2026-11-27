import { OverflowAxis, OverflowCollapseFrom } from "../dom/overflow-fit.js";
import * as React from "react";
//#region src/react/useOverflow.d.ts
/** The attribute a live item carries, so the hook knows which item has focus. */
declare const ITEM_INDEX_ATTRIBUTE = "data-overflow-index";
/** The attribute on each measuring copy of an item. */
declare const MEASURE_ITEM_ATTRIBUTE = "data-overflow-measure-item";
/** The attribute on the measuring copy of the reserve control. */
declare const MEASURE_RESERVE_ATTRIBUTE = "data-overflow-measure-more";
/** What `useOverflow` takes: the item count, the axis, which end gives way, and how to report the hidden items. */
export interface UseOverflowParameters {
  /** How many items the row has. */
  readonly count: number;
  /** `inline` fits widths (a row, the same in right to left), `block` fits heights (a column). @default "inline" */
  readonly axis?: OverflowAxis;
  /** Changes whenever the items change in a way that can change their sizes (ids, labels, icons, density): the row re-measures. */
  readonly shapeKey?: string;
  /** Which end gives way: `end` hides trailing items, `start` hides leading ones. @default "end" */
  readonly collapseFrom?: OverflowCollapseFrom;
  /** The most items shown even when more would fit. */
  readonly maxVisible?: number;
  /** The key `onOverflowChange` reports for an item; `null` leaves it out (a separator). @default the index as a string */
  readonly getKey?: (index: number) => string | null;
  /** Called with the hidden items' keys, in source order, whenever that set changes. */
  readonly onOverflowChange?: (hiddenKeys: string[]) => void;
}
/** What `useOverflow` returns: how many items show and which are hidden, and the refs for the live and measuring rows. */
export interface UseOverflowReturn {
  /** How many items are shown. */
  readonly visibleCount: number;
  /** How many items are hidden (in the reserve control's list). */
  readonly hiddenCount: number;
  /** The first shown index (0 unless `collapseFrom` is `start`). */
  readonly visibleStart: number;
  /** One past the last shown index (`count` unless `collapseFrom` is `end`). */
  readonly visibleEnd: number;
  /** Whether item `index` is in the overflow, not in the row. */
  readonly isHidden: (index: number) => boolean;
  /** Ref for the live row: the box the items must fit in (its content size, without padding). A callback ref, so any element takes it. */
  readonly rootRef: React.RefCallback<HTMLElement>;
  /** Ref for the hidden measuring row; its flex gap is the gap between items. */
  readonly measureRef: React.RefCallback<HTMLElement>;
  /** Ref for the live reserve control (the More or +N trigger), which takes focus when the focused item overflows. */
  readonly focusReserveRef: React.RefCallback<HTMLElement>;
  /** Spread on each live item, so the hook knows which item has focus. */
  readonly itemProps: (index: number) => {
    readonly [ITEM_INDEX_ATTRIBUTE]: number;
  };
  /** Spread on each item's copy in the measuring row, in order. */
  readonly measureItemProps: (index: number) => {
    readonly [MEASURE_ITEM_ATTRIBUTE]: "";
  };
  /** Spread on the reserve control's copy in the measuring row. */
  readonly measureReserveProps: {
    readonly [MEASURE_RESERVE_ATTRIBUTE]: "";
  };
}
/**
 * Fits a row of items to its box and reports what overflows: the React half of a toolbar's More menu, an `OverflowList`'s "+N", a
 * collapsing breadcrumb. See the file header for the markup it expects.
 */
export declare function useOverflow({ count, axis, shapeKey, collapseFrom, maxVisible, getKey, onOverflowChange }: UseOverflowParameters): UseOverflowReturn;
//#endregion
export {};