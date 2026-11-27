import * as React from "react";
//#region src/ui/data-grid-pagination-status.d.ts
export interface DataGridPaginationStatusProps {
  /** Extra classes for the readout. */
  className?: string;
  /** Replace the rendered string entirely. Receives the same shape the
   *  default render computes. Useful for i18n / formatting overrides. */
  format?: (parts: PaginationStatusParts) => React.ReactNode;
}
/** The numbers `DataGridPaginationStatus` builds its readout from, handed to `format`. */
export interface PaginationStatusParts {
  mode: 'paged' | 'infinite' | 'numbered';
  /** 1-indexed; defined in `paged` + `numbered`. `null` in infinite. */
  page: number | null;
  totalPages: number | null;
  pageSize: number;
  /** Visible row range on current page — `null` in infinite. */
  rangeStart: number | null;
  rangeEnd: number | null;
  /** Total count when adapter supplies it. */
  totalCount: number | null;
  /** Loaded row count — drives infinite mode's readout. */
  loadedCount: number;
}
/** A mode-aware status readout: "Showing 21–40 of 213", "Page 3 of 27 · 530 results" or "Loaded 90 of 800". */
export declare function DataGridPaginationStatus({ className, format }: DataGridPaginationStatusProps): import("react/jsx-runtime").JSX.Element;
//#endregion