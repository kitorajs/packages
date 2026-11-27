import { DataGridColumn } from "../types.js";
//#region src/ui/data-grid-search-columns.d.ts
export interface DataGridSearchColumnsProps<TRow> {
  /** The grid's columns; those with `meta.searchable` are listed. */
  columns: readonly DataGridColumn<TRow>[];
}
/** A "Fields" menu that picks which searchable columns the search query targets; renders nothing without searchable columns. */
export declare function DataGridSearchColumns<TRow>({ columns }: DataGridSearchColumnsProps<TRow>): import("react/jsx-runtime").JSX.Element | null;
//#endregion