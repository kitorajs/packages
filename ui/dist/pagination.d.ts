import { Button } from "./button.js";
import { PaginationChangeEventDetails } from "@kitora/primitives/react";
import * as React from "react";
//#region src/pagination.d.ts
/** The pager's landmark: a centred `<nav aria-label="pagination">` around `PaginationContent`. */
declare function Pagination({ className, ...props }: React.ComponentProps<"nav">): import("react/jsx-runtime").JSX.Element;
/** The row of chips: a `<ul>` that goes in `Pagination` and holds `PaginationItem`s. */
declare function PaginationContent({ className, ...props }: React.ComponentProps<"ul">): import("react/jsx-runtime").JSX.Element;
/** One slot in `PaginationContent`: an `<li>` around a link, a chip or an ellipsis. */
declare function PaginationItem({ ...props }: React.ComponentProps<"li">): import("react/jsx-runtime").JSX.Element;
type PaginationLinkProps = {
  /** Whether this chip is the current page: drawn outlined and marked `aria-current="page"`. */
  isActive?: boolean;
  /**
   * Unavailable (the previous chip on page 1): `aria-disabled="true"` and `data-disabled`, faded, clicks and
   * Enter swallowed. Focus is kept, so a keyboard user still hears that the edge exists; a link keeps its `href`.
   * @default false
   */
  disabled?: boolean;
  /**
   * The element to draw instead of an `<a>`: `<button type="button" />` for a pager over client state (no URL per
   * page). Its own props are kept; the link's props merge onto it.
   */
  render?: React.ReactElement<Record<string, unknown>>;
} & Pick<React.ComponentProps<typeof Button>, "size"> & React.ComponentProps<"a">;
/** A page chip: a ghost `Button` drawn as an `<a>` (or `render`), outlined when `isActive`. Goes in a `PaginationItem`. */
declare function PaginationLink({ className, isActive, size, disabled, render, onClick, children, ...props }: PaginationLinkProps): import("react/jsx-runtime").JSX.Element;
/** The previous-page chip: a left chevron (mirrored right to left) and `text`, which hides under `sm`. */
declare function PaginationPrevious({ className, text, ...props }: React.ComponentProps<typeof PaginationLink> & {
  /** The visible text beside the chevron. @default "Previous" */
  text?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The next-page chip: `text`, which hides under `sm`, and a right chevron (mirrored right to left). */
declare function PaginationNext({ className, text, ...props }: React.ComponentProps<typeof PaginationLink> & {
  /** The visible text beside the chevron. @default "Next" */
  text?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Jump to the first page: an icon chip (double chevron, mirrored in right-to-left text). */
declare function PaginationFirst({ ...props }: React.ComponentProps<typeof PaginationLink>): import("react/jsx-runtime").JSX.Element;
/** Jump to the last page: an icon chip (double chevron, mirrored in right-to-left text). */
declare function PaginationLast({ ...props }: React.ComponentProps<typeof PaginationLink>): import("react/jsx-runtime").JSX.Element;
/** The gap between page runs: a "…" icon, hidden from screen readers, with `label` as screen-reader text. */
declare function PaginationEllipsis({ className, label, ...props }: React.ComponentProps<"span"> & {
  /** The screen-reader text for the hidden pages. @default "More pages" */
  label?: string;
}): import("react/jsx-runtime").JSX.Element;
interface PaginationJumpToPageProps extends Omit<React.ComponentProps<"div">, "children"> {
  /** How many pages exist; a typed page is clamped to 1…`totalPages` (no upper bound for `Infinity`). @default Infinity */
  totalPages?: number;
  /** The current page, shown as the input's placeholder. */
  page?: number;
  /** Called with the clamped page when Enter or Go commits a typed number. */
  onJump: (page: number) => void;
  /** The visible label, linked to the input. @default "Go to page" */
  label?: React.ReactNode;
  /** The Go button's text. @default "Go" */
  goLabel?: string;
  /** Show the Go button (Enter commits either way). @default true */
  showGoButton?: boolean;
  /** Whether the input and the Go button are disabled. @default false */
  disabled?: boolean;
}
/** What {@link usePaginationJump} returns: the typed draft and the props a text box of your own spreads, and `commit` for a Go button. */
interface PaginationJump {
  readonly draft: string;
  readonly commit: () => void;
  readonly inputProps: {
    readonly value: string;
    readonly onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
    readonly onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  };
}
/**
 * The behaviour of "Go to page __" for a box of your own: digits only, Enter or `commit` jumps to the typed page clamped to
 * 1…`totalPages` and clears it (Enter never submits a host form), Escape clears a draft and stops there (with nothing typed it reaches the
 * host, so a dialog closes). `PaginationJumpToPage` runs on it.
 */
declare function usePaginationJump({ totalPages, onJump, disabled }: {
  totalPages?: number;
  onJump: (page: number) => void;
  disabled?: boolean;
}): PaginationJump;
/**
 * "Go to page __": a labelled numeric text box (digits only). Enter or Go commits the typed page, clamped to 1…`totalPages`, then clears
 * it; Escape clears the draft. It renders no `<form>` (so it sits inside a host form without nesting one; Enter never submits the host
 * form), and its id is generated, so two pagers on a page never collide.
 */
declare function PaginationJumpToPage({ totalPages, page, onJump, label, goLabel, showGoButton, disabled, className, ...props }: PaginationJumpToPageProps): import("react/jsx-runtime").JSX.Element;
interface PaginationPageSizeProps extends Omit<React.ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  /** The page size when the parent owns it (`Infinity` for every row on one page). */
  value?: number;
  /** The starting page size when the control owns it. @default the first option */
  defaultValue?: number;
  /** Called once per pick with the new size. */
  onValueChange?: (size: number) => void;
  /** The sizes offered. @default [10, 20, 50, 100] */
  options?: readonly number[];
  /** The visible label; it names the select. @default "Per page" */
  label?: React.ReactNode;
  /** The text of the `Infinity` option. @default "All" */
  allLabel?: string;
  /** Whether the select is disabled. */
  disabled?: boolean;
}
/** Rows per page: a ui `Select` (listbox semantics: arrows, typeahead, Enter, Escape) named by its visible label; `Infinity` shows as "All". */
declare function PaginationPageSize({ value, defaultValue, onValueChange, options, label, allLabel, disabled, className, ...props }: PaginationPageSizeProps): import("react/jsx-runtime").JSX.Element;
/** Every string `PaginationControl` reads, for localisation. */
interface PaginationLabels {
  /** The nav's `aria-label`. */
  nav: string;
  previous: string;
  next: string;
  first: string;
  last: string;
  /** The visible text of the previous / next chips (hidden under `sm`). */
  previousText: string;
  nextText: string;
  /** A page chip's `aria-label`. */
  page: (page: number, current: boolean) => string;
  morePages: string;
  /** The visible label of the jump-to-page input. */
  jumpTo: string;
  /** The jump's Go button. */
  go: string;
  /** The visible label of the page-size select. */
  pageSize: string;
  /** The page-size option for `Infinity` (every row on one page). */
  all: string;
}
/** The English strings `PaginationControl`, `PaginationJumpToPage` and `PaginationPageSize` use for any label left out. */
declare const DEFAULT_PAGINATION_LABELS: PaginationLabels;
interface PaginationControlProps extends Omit<React.ComponentProps<"nav">, "children"> {
  /** How many pages exist; `Infinity` when unknown (next stays enabled, no last chip). */
  totalPages: number;
  /** The current page (1-based) when the parent owns it. */
  page?: number;
  /** The starting page when the control owns it. @default 1 */
  defaultPage?: number;
  /** Called with the new page; `details.cancel()` keeps the current one. */
  onPageChange?: (page: number, details: PaginationChangeEventDetails) => void;
  /** Pages either side of the current one. @default 1 */
  siblingCount?: number;
  /** Pages always shown at each end. @default 1 */
  boundaryCount?: number;
  /** Show the first / last chips. @default false */
  showFirstLast?: boolean;
  /** Show the previous / next chips. @default true */
  showPreviousNext?: boolean;
  /** Whether every chip is disabled. @default false */
  disabled?: boolean;
  /**
   * A URL per page: the chips become links (a router can intercept the click). Without it they are
   * `<button type="button">`s over client state.
   */
  getPageHref?: (page: number) => string;
  /** Strings for localisation; any key left out keeps its English default. */
  labels?: Partial<PaginationLabels>;
  /** Add a "Go to page" input after the chips (`PaginationJumpToPage`); a jump reports `onPageChange` with the reason `jump`. @default false */
  showJumpToPage?: boolean;
  /** The page size when the parent owns it. Giving this, `defaultPageSize`, `pageSizeOptions` or `onPageSizeChange` shows `PaginationPageSize`. */
  pageSize?: number;
  /** The starting page size when the control owns it. */
  defaultPageSize?: number;
  /** The page sizes offered (`Infinity` shows as `labels.all`). @default [10, 20, 50, 100] */
  pageSizeOptions?: readonly number[];
  /** Called once per pick with the new page size; the parent recomputes `totalPages` (and the page) from it. */
  onPageSizeChange?: (size: number) => void;
}
/**
 * A complete pager: previous, the page chips with ellipses, next (and optionally first / last), built from the parts
 * above on `usePagination`. Controlled (`page` + `onPageChange`) or not (`defaultPage`).
 */
declare function PaginationControl({ totalPages, page: pageProp, defaultPage, onPageChange, siblingCount, boundaryCount, showFirstLast, showPreviousNext, disabled, getPageHref, labels: labelsProp, showJumpToPage, pageSize, defaultPageSize, pageSizeOptions, onPageSizeChange, className, ...props }: PaginationControlProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { DEFAULT_PAGINATION_LABELS, Pagination, PaginationContent, PaginationControl, type PaginationControlProps, PaginationEllipsis, PaginationFirst, PaginationItem, type PaginationJump, PaginationJumpToPage, type PaginationJumpToPageProps, type PaginationLabels, PaginationLast, PaginationLink, type PaginationLinkProps, PaginationNext, PaginationPageSize, type PaginationPageSizeProps, PaginationPrevious, usePaginationJump };