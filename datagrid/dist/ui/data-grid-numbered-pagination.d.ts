import * as React from "react";
//#region src/ui/data-grid-numbered-pagination.d.ts
export interface DataGridNumberedPaginationProps {
  /**
   * Max number of page chips before ellipses kick in
   * (`1 2 3 4 5 … 19`). Higher = more numbers; lower = more ellipses.
   * @default 7
   */
  siblingCount?: number;
  /** Extra classes for the pagination bar. */
  className?: string;
  /**
   * Render override for a single page chip (custom theming, links, …).
   * @default `DefaultPageChip`
   */
  PageChip?: React.ComponentType<PageChipProps>;
}
export interface PageChipProps {
  /** The chip's page number (1-indexed). */
  page: number;
  /** Whether this is the current page. */
  isCurrent: boolean;
  /** Called when the chip is clicked. */
  onClick: () => void;
}
/** Page-number pagination (prev, 1 2 3 … N, next) for `numbered` mode; renders nothing in other modes. */
export declare function DataGridNumberedPagination({ siblingCount, className, PageChip }: DataGridNumberedPaginationProps): import("react/jsx-runtime").JSX.Element | null;
/**
 * The chips for `page` of `totalPages`, from the shared pagination model (`paginationRange` in
 * `@kitora/primitives/core`, the same maths the ui `PaginationControl` and `usePagination` use), with both
 * ellipses written as `'…'`. `siblingCount` keeps this pager's meaning, the TOTAL number of chips (7 by default):
 * it maps to one boundary page at each end and `floor((siblingCount - 5) / 2)` pages either side of the current
 * one, so the pager keeps a constant width wherever the current page is.
 *
 * Examples (siblingCount = 7):
 *   p=1, total=50  →  [1, 2, 3, 4, 5, …, 50]
 *   p=25, total=50 →  [1, …, 24, 25, 26, …, 50]
 *   p=50, total=50 →  [1, …, 46, 47, 48, 49, 50]
 *   total=4        →  [1, 2, 3, 4] (no ellipses needed)
 *   total unknown  →  a window around the page plus a trailing `…`
 */
export declare function computePageItems(page: number, totalPages: number, siblingCount: number): (number | '…')[];
//#endregion