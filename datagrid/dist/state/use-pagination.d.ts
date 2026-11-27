import { PageInfo } from "../types.js";
//#region src/state/use-pagination.d.ts
/** `useDataGridPagination()` in `paged` mode: prev/next cursor steps over the page info. */
export interface PagedPaginationView {
  mode: 'paged';
  pageSize: number;
  hasPrev: boolean;
  hasNext: boolean;
  goPrev: () => void;
  goNext: () => void;
  goFirst: () => void;
  pageInfo: PageInfo;
  totalCount: number | null;
}
/** `useDataGridPagination()` in `infinite` mode: whether more rows exist each way and `loadMore`. */
export interface InfinitePaginationView {
  mode: 'infinite';
  pageSize: number;
  hasMore: {
    up: boolean;
    down: boolean;
  };
  loadingMore: {
    up: boolean;
    down: boolean;
  };
  loadMore: (direction: 'up' | 'down') => Promise<void>;
  totalCount: number | null;
}
/** `useDataGridPagination()` in `numbered` mode: the page, page count and page navigators. */
export interface NumberedPaginationView {
  mode: 'numbered';
  page: number;
  pageSize: number;
  totalPages: number;
  totalCount: number;
  hasPrev: boolean;
  hasNext: boolean;
  goPage: (n: number) => void;
  goFirst: () => void;
  goLast: () => void;
  goPrev: () => void;
  goNext: () => void;
}
/** What `useDataGridPagination()` returns: one view per pagination mode, told apart by `mode`. */
export type PaginationView = PagedPaginationView | InfinitePaginationView | NumberedPaginationView;
/** Reads the grid's pagination for its current mode, for building your own pagination UI; narrow on `mode`. */
export declare function useDataGridPagination(): PaginationView;
//#endregion