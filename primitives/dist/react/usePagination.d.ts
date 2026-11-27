import { PaginationRangeItem } from "../core/pagination.js";
import { ChangeEventDetails } from "./eventDetails.js";
//#region src/react/usePagination.d.ts
/** Why the page changed: a page chip, the previous / next buttons, the first / last buttons, or a typed page number (`jump`, ui's `PaginationJumpToPage`). */
export type PaginationChangeReason = "page-press" | "previous-press" | "next-press" | "first-press" | "last-press" | "jump" | "none";
/** What `onPageChange` receives as its second argument. */
export type PaginationChangeEventDetails = ChangeEventDetails<PaginationChangeReason>;
/** What {@link usePagination} takes. */
export interface UsePaginationParameters {
  /** How many pages exist; `Infinity` when unknown (next stays enabled, last does nothing). */
  totalPages: number;
  /** The current page (1-based) when the parent owns it. */
  page?: number | undefined;
  /** The starting page when the hook owns it. @default 1 */
  defaultPage?: number | undefined;
  /** Called with the new page on every move; `details.cancel()` refuses it. */
  onPageChange?: ((page: number, details: PaginationChangeEventDetails) => void) | undefined;
  /** Pages shown on each side of the current one. @default 1 */
  siblingCount?: number | undefined;
  /** Pages always shown at each end. @default 1 */
  boundaryCount?: number | undefined;
  /** Disables every move (the chips still render). @default false */
  disabled?: boolean | undefined;
}
/** What {@link usePagination} returns. */
export interface UsePaginationReturn {
  /** The current page, clamped to `1..totalPages`. */
  page: number;
  totalPages: number;
  /** The chips to draw, in order (see `paginationRange`). */
  items: PaginationRangeItem[];
  hasPrevious: boolean;
  hasNext: boolean;
  disabled: boolean;
  /** Moves to `page` (clamped); `event` is the DOM event behind it, for the change details. */
  setPage: (page: number, event?: Event, reason?: PaginationChangeReason) => void;
  previous: (event?: Event) => void;
  next: (event?: Event) => void;
  first: (event?: Event) => void;
  last: (event?: Event) => void;
}
/** The page state and chip range of one pager. */
export declare function usePagination(parameters: UsePaginationParameters): UsePaginationReturn;
//#endregion