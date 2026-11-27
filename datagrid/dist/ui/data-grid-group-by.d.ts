import { DataGridColumn } from "../types.js";
//#region src/ui/data-grid-group-by.d.ts
export interface DataGridGroupByProps<TRow> {
  /** The grid's columns; those with `meta.groupable` (or a `sortFieldId`) are offered. */
  columns: readonly DataGridColumn<TRow>[];
}
/**
 * Toolbar dropdown to pick which column rows are grouped by. Eligible
 * columns are those with `meta.groupable` (or `meta.sortFieldId` as a
 * proxy for "enum-y field"). "None" clears.
 */
export declare function DataGridGroupBy<TRow>({ columns }: DataGridGroupByProps<TRow>): import("react/jsx-runtime").JSX.Element | null;
//#endregion