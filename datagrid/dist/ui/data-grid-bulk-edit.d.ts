import { DataGridColumn } from "../types.js";
//#region src/ui/data-grid-bulk-edit.d.ts
export interface DataGridBulkEditPopoverProps<TRow> {
  /** The grid's columns; the dialog edits the one named by the UI state's `bulkEditColumnId`. */
  columns: readonly DataGridColumn<TRow>[];
}
/**
 * The "Edit selected" dialog: sets one column to one value on every selected row through `bulkUpdate`, as one undo step. Opened from the column header menu.
 */
export declare function DataGridBulkEditPopover<TRow>({ columns }: DataGridBulkEditPopoverProps<TRow>): import("react/jsx-runtime").JSX.Element | null;
//#endregion