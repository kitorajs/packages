import { DataGridColumn } from "../types.js";
//#region src/ui/data-grid-column-visibility.d.ts
export interface DataGridColumnVisibilityProps<TRow> {
  /** The columns the menu lists; columns with `meta.hideable === false` are left out. */
  columns: readonly DataGridColumn<TRow>[];
}
/**
 * Column visibility menu — toggles which columns appear. Skips any column
 * marked `meta.hideable === false`. A column's meaning shows as its second line (and its item's description): its
 * `meta.description`, else the body of its `meta.help`.
 */
export declare function DataGridColumnVisibility<TRow>({ columns }: DataGridColumnVisibilityProps<TRow>): import("react/jsx-runtime").JSX.Element;
//#endregion