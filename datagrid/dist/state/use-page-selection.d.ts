import { SortRule } from "../types.js";
import * as React from "react";
//#region src/state/use-page-selection.d.ts
/**
 * The checkbox column's selection over the rows a page shows, for a grid of your own: the header box's
 * state (`allSelected`, or `someSelected` for the mixed box) and `toggleAll`, a row box's `toggleRow`, and the
 * modifier clicks on a row body (`onRowSelectClick`: Shift selects from the last row clicked to this one, Cmd or
 * Ctrl toggles this row; a plain click only moves the anchor and returns `false`, so the caller runs its own row
 * click). `<DataGrid>` runs on this hook; the selection itself lives in `DataGridUIProvider`.
 */
export interface DataGridPageSelection {
  readonly allSelected: boolean;
  readonly someSelected: boolean;
  readonly toggleAll: (next: boolean) => void;
  readonly toggleRow: (rowId: string, next: boolean, rowIndex: number) => void;
  readonly onRowSelectClick: (rowId: string, rowIndex: number, event: React.MouseEvent) => boolean;
}
/** See {@link DataGridPageSelection}. `rowIds` are the ids of the rows on the page, in order. */
export declare function useDataGridPageSelection(rowIds: readonly string[]): DataGridPageSelection;
/**
 * The sort a header click asks for: an unsorted column sorts ascending, an ascending one descending, a
 * descending one drops its rule. The click replaces any other rule, as `<DataGrid>`'s headers do; pass the result to
 * `setSort` (it takes an updater).
 */
export declare function cycleHeaderSort(prev: readonly SortRule[], fieldId: string): SortRule[];
//#endregion