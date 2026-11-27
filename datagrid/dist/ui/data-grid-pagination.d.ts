//#region src/ui/data-grid-pagination.d.ts
export interface DataGridPaginationProps {
  /**
   * Page size choices, in ui's `PaginationPageSize` (a `Select` named "Rows per page").
   * @default [10, 20, 50, 100]
   */
  pageSizeOptions?: number[];
  /**
   * Show row range "1-20 of 213".
   * @default true
   */
  showRange?: boolean;
}
/** Prev/next pagination with a page-size picker and a row range, for `paged` mode. */
export declare function DataGridPagination({ pageSizeOptions, showRange }: DataGridPaginationProps): import("react/jsx-runtime").JSX.Element;
//#endregion