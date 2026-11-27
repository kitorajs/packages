import { PageInfo } from "./types.js";
import { DataGridEditHistory } from "./state/edit-history.js";
import { AdapterCapabilities, DataGridAdapter } from "./adapter.js";
import * as React from "react";
//#region src/provider.d.ts
interface MutatorMap<TRow> {
  updateRow?: (rowId: string, patch: Partial<TRow>) => Promise<void>;
  deleteRow?: (rowId: string) => Promise<void>;
  duplicateRow?: (rowId: string) => Promise<void>;
  bulkUpdate?: (rowIds: string[], patch: Partial<TRow>) => Promise<void>;
  bulkDelete?: (rowIds: string[]) => Promise<void>;
  moveRow?: (rowId: string, beforeRowId: string | null) => Promise<void>;
  bulkMoveRows?: (rowIds: string[], beforeRowId: string | null) => Promise<void>;
}
/** How the grid pages its rows: prev/next cursor pages, infinite append, or numbered offset pages. */
export type PaginationMode = 'paged' | 'infinite' | 'numbered';
export interface InfiniteScrollState {
  /** Whether more rows exist past the current top / bottom edge. */
  hasMore: {
    up: boolean;
    down: boolean;
  };
  /** True while a `loadMore(dir)` call is in flight. */
  loadingMore: {
    up: boolean;
    down: boolean;
  };
  /**
   * Append (down) or prepend (up) the next page using the tracked
   * end-cursor / start-cursor. No-op outside `infinite` mode.
   */
  loadMore: (direction: 'up' | 'down') => Promise<void>;
}
export interface NumberedPaginationState {
  /** 1-indexed current page. */
  page: number;
  /** Total pages — derived from `totalCount / pageSize` once known. */
  totalPages: number;
  /** True while any loadMore-style call is in flight (not really used in numbered, kept for symmetry). */
  loading: boolean;
  /** Jumps to page `n` (1-indexed). */
  goPage: (n: number) => void;
  /** Jumps to the first page. */
  goFirst: () => void;
  /** Jumps to the last page. */
  goLast: () => void;
  /** Steps back one page. */
  goPrev: () => void;
  /** Steps forward one page. */
  goNext: () => void;
  /** Whether a previous page exists. */
  hasPrev: boolean;
  /** Whether a next page exists. */
  hasNext: boolean;
}
/** What `useDataGrid()` returns: the loaded rows, paging state, adapter capabilities and mutators, and helpers to refetch and load children. */
export interface DataGridContextValue<TRow = unknown, TWhere = unknown> {
  /** Rows for the current page (paged mode) OR the full accumulated set
   *  across every loaded page (infinite mode). */
  rows: TRow[];
  /** Cursor pageInfo from the last load. In infinite mode, reflects the
   *  most-recently-fetched edge — use `infinite.hasMore` for end-of-list
   *  checks. */
  pageInfo: PageInfo;
  /** Total count, when supplied by adapter. */
  totalCount: number | null;
  loading: boolean;
  /** True when any in-flight request is running (initial OR re-fetch). */
  fetching: boolean;
  /** Current pagination mode (mirrors the `paginationMode` prop). */
  paginationMode: PaginationMode;
  /** Infinite-scroll state + `loadMore()`. `hasMore` is always false +
   *  `loadMore` is a no-op outside `infinite` mode. */
  infinite: InfiniteScrollState;
  /** Numbered-pagination state + page navigators. `page` is always 1 +
   *  navigators are no-ops outside `numbered` mode. */
  numbered: NumberedPaginationState;
  capabilities: AdapterCapabilities;
  mutators: MutatorMap<TRow>;
  /** The adapter — exposed for advanced consumers (filter bar reads
   *  `filterFields` / `search` off it; CSV export uses `load` directly). */
  adapterRef: DataGridAdapter<TRow, TWhere>;
  getRowId: (row: TRow) => string;
  /** Refetches the current page; also forgets the edit history (the rows may have changed underneath it). */
  refresh: () => Promise<void>;
  /** The edit history (undo / redo of inline edits, pastes and bulk edits); null when off or without `updateRow`. Read it through `useDataGridHistory()`. */
  history: DataGridEditHistory<TRow> | null;
  /**
   * Imperatively paginate every row matching the CURRENT filters / sort /
   * search via cursor pagination. Used by CSV export and bulk operations
   * that need the full result set.
   *
   *   batchSize  page size for each round trip (default 100)
   *   maxRows    hard cap; stops fetching once accumulated rows reach it
   *   signal     optional AbortSignal to cancel in-flight requests
   */
  fetchAll: (options?: {
    batchSize?: number;
    maxRows?: number;
    signal?: AbortSignal;
  }) => Promise<TRow[]>;
  /**
   * Tree expansion — load children for a row. Cached per rowId until
   * `invalidateChildren(rowId)` (or full `refresh()`). Returns `null`
   * while loading, `[]` when no children, or the actual array.
   */
  childrenOf: (rowId: string) => TRow[] | null;
  loadChildrenFor: (rowId: string) => Promise<void>;
  invalidateChildren: (rowId?: string) => void;
}
export interface DataGridProviderProps<TRow> {
  /** Where the grid's rows come from: its loader, filter and search config, capabilities and mutators. */
  adapter: DataGridAdapter<TRow>;
  /**
   * Apply mutations locally before the adapter resolves so the UI feels
   * instant. Rolls back on error.
   *
   * Affects: `updateRow`, `deleteRow`, `bulkUpdate`, `bulkDelete`. Skipped
   * for `duplicateRow / moveRow / bulkMoveRows` (those need the server
   * to compute the new id / position).
   * @default true
   */
  optimistic?: boolean;
  /**
   * - `paged` (default): each filter/sort/cursor change replaces `rows`.
   *   Drives `<DataGridPagination>` (prev/next + page-size). Cursor-based
   *   adapter contract (`first / after / last / before`).
   * - `infinite`: filter/sort change resets to first page; `loadMore('down')`
   *   appends the next page (forward cursor) and `loadMore('up')` prepends
   *   the previous page (backward cursor). Cursor-based.
   * - `numbered`: classic offset/limit pagination — supports jump-to-page-N.
   *   Drives `<DataGridNumberedPagination>` (1 2 3 … N) and friends.
   *   Adapter must declare `pagination: { offset: true }` or the provider
   *   raises a clear error at mount.
   *
   * The same accumulated `rows` array drives every layout (table / cards /
   * kanban / media-grid / virt) — no per-layout duplication.
   * @default "paged"
   */
  paginationMode?: PaginationMode;
  /**
   * Undo and redo of edits (inline edit, paste, bulk edit) with Mod+Z / Mod+Shift+Z / Ctrl+Y inside the grid
   * and `DataGridUndoRedo`. On by default whenever the adapter has `updateRow`, keeping
   * `DATAGRID_HISTORY_LIMIT` (100) steps; `{ limit }` changes that, `false` turns it off. A new adapter or a
   * `refresh()` clears it.
   * @default true
   */
  history?: boolean | {
    limit?: number;
  };
  /** The grid and its toolbar parts, which read the loaded data through `useDataGrid()`. */
  children: React.ReactNode;
}
/** Loads rows from an adapter and shares them, paging and mutators with every grid part below it. Place it inside a `DataGridUIProvider`. */
export declare function DataGridProvider<TRow>({ adapter, optimistic, paginationMode, history, children }: DataGridProviderProps<TRow>): import("react/jsx-runtime").JSX.Element;
/** Reads the nearest `DataGridProvider`'s rows, paging state and mutators; throws outside one. */
export declare function useDataGrid<TRow = unknown>(): DataGridContextValue<TRow>;
//#endregion
export {};