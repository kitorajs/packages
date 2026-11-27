import * as React from "react";
//#region src/ui/data-grid-bulk-actions.d.ts
export interface DataGridBulkActionsProps {
  /** Render extra action buttons inside the bar. */
  children?: React.ReactNode;
  /** Hide the built-in "Delete" button. */
  hideDelete?: boolean;
  /** Total override (defaults to `totalCount` from the data context). */
  total?: number;
}
/**
 * Floating bulk-action bar visible when `selectedIds.length > 0`. Built-in
 * "Delete" button hides when the adapter doesn't implement `bulkDelete`.
 * It is a `ToolbarButton` (same ghost/sm look as a `Button`) so it is a stop
 * of the bar's arrow-key order; extra actions in `children` join that order
 * when they are `ToolbarButton`s too.
 */
export declare function DataGridBulkActions({ children, hideDelete, total }: DataGridBulkActionsProps): import("react/jsx-runtime").JSX.Element;
//#endregion