//#region src/core/pagination.d.ts
/** One entry of a pager: a page number (1-based) or an ellipsis standing for the hidden pages on that side. */
export type PaginationRangeItem = number | "ellipsis-start" | "ellipsis-end";
/** What {@link paginationRange} takes. */
export interface PaginationRangeOptions {
  /** The current page, 1-based. Out-of-range values are clamped first (see {@link clampPage}). */
  readonly page: number;
  /** How many pages exist; `Infinity` when the total is unknown, `0` for an empty list (no items). */
  readonly totalPages: number;
  /** Pages shown on each side of the current one. @default 1 */
  readonly siblingCount?: number;
  /** Pages always shown at each end. @default 1 */
  readonly boundaryCount?: number;
}
/**
 * `page` limited to `1..totalPages` (at least 1 when the total is unknown or 0). A non-finite or fractional page is
 * floored, NaN reads as 1: a controlled pager fed a stale page after the list shrank lands on the last page instead
 * of an empty one.
 */
export declare function clampPage(page: number, totalPages: number): number;
/** How many pages `totalItems` fill at `pageSize` per page (0 items is 0 pages; a size below 1 counts as 1). */
export declare function pageCount(totalItems: number, pageSize: number): number;
/** The number of items {@link paginationRange} returns once the total is larger than it (the pager's fixed width). */
export declare function paginationWidth(siblingCount?: number, boundaryCount?: number): number;
/**
 * The items a pager draws, in order. Examples with the defaults (one sibling, one boundary page):
 *   page 1 of 50  → 1 2 3 4 5 … 50
 *   page 25 of 50 → 1 … 24 25 26 … 50
 *   page 50 of 50 → 1 … 46 47 48 49 50
 *   page 4 of 7   → 1 2 3 4 5 6 7 (fits, no ellipsis)
 *   page 3 of ∞   → 1 2 3 4 5 6 7 …
 */
export declare function paginationRange({ page, totalPages, siblingCount, boundaryCount }: PaginationRangeOptions): PaginationRangeItem[];
//#endregion