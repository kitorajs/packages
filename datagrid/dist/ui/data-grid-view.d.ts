import { DataGridProps } from "./data-grid.js";
import { DataGridLayout } from "../layouts/types.js";
//#region src/ui/data-grid-view.d.ts
export interface DataGridViewProps<TRow> extends DataGridProps<TRow> {
  /**
   * Extra layouts in addition to the built-in "table".
   * @default []
   */
  layouts?: DataGridLayout<TRow>[];
  /** Per-row accent — paints a 2px left border on the row / card. */
  rowAccent?: (row: TRow) => 'success' | 'warn' | 'danger' | undefined;
}
/**
 * Renders the active layout based on `useDataGridUI().layoutId`.
 *
 * - `'table'` (default) → forwards every prop to `<DataGrid>`
 * - any other id → calls the matching layout's `render(ctx)` with a
 *   prebuilt `LayoutCtx`
 */
export declare function DataGridView<TRow>(props: DataGridViewProps<TRow>): import("react/jsx-runtime").JSX.Element;
//#endregion