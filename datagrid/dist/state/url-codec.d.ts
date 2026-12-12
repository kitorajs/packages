import { FilterCondition, PaginationState, SortRule } from "../types.js";
//#region src/state/url-codec.d.ts
/**
 * Compact URL-codec for grid state. Each piece is encoded under its own
 * key so a partial query string is still meaningful — `?q=hello` works
 * without filters / sort / page.
 *
 * Keys (configurable via `namespace`):
 *   q       — search string
 *   f       — filters (JSON array, base64-safe)
 *   s       — sort (`fieldId:asc,otherId:desc` style)
 *   p       — page number (1-indexed)
 *   ps      — page size
 *   v       — active saved view id
 *   hc      — hidden columns (comma-joined)
 *   co      — column order (comma-joined)
 *   d       — density (`compact` | `comfortable`)
 *   l       — layout id
 */
export interface GridUrlState {
  /** The search query (`q`). */
  search: string;
  /** The active filters (`f`). */
  filters: FilterCondition[];
  /** The sort rules (`s`). */
  sort: SortRule[];
  /** The current page; only the page number goes in the URL (`p`). */
  pagination: PaginationState;
  /** Rows per page (`ps`). */
  pageSize: number;
  /** The active saved view's id (`v`); null for none. */
  viewId: string | null;
  /** Ids of the hidden columns (`hc`). */
  hiddenColumns: string[];
  /** Column ids in their current order (`co`). */
  columnOrder: string[];
  /** The grid density (`d`). */
  density: 'compact' | 'comfortable';
  /** The active layout's id (`l`). */
  layoutId: string;
}
/** How grid state maps to the query string: a key prefix and the state pieces to keep out of the URL. */
export interface UrlCodecOptions {
  /** Prefix to namespace the keys (e.g. when 2 grids on one page). Default empty. */
  namespace?: string;
  /** State pieces kept out of the URL entirely: `readUrlState` never returns
   *  them and `writeUrlState` leaves their query keys untouched (neither set
   *  nor deleted), so a page can keep e.g. `filters` out of share-links, or
   *  let other code own one of the keys. Default: nothing excluded. */
  exclude?: ReadonlyArray<keyof GridUrlState>;
  /** The page size the grid starts with (`DataGridUIProvider`'s
   *  `defaultPageSize`): left out of the URL like any default.
   *  @default 20 */
  defaultPageSize?: number;
}
/** Read URL state from a `URLSearchParams`. Pass `new URLSearchParams(window.location.search)`. */
export declare function readUrlState(params: URLSearchParams, options?: UrlCodecOptions): Partial<GridUrlState>;
/** Encode the live grid state into a `URLSearchParams`. Mutates `params` so
 *  callers can layer multiple grids onto the same query string. */
export declare function writeUrlState(params: URLSearchParams, state: GridUrlState, options?: UrlCodecOptions): URLSearchParams;
//#endregion