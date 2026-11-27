import { DataGridLayout } from "./types.js";
//#region src/layouts/layout-selector.d.ts
export interface DataGridLayoutSwitcherProps<TRow = unknown> {
  /**
   * Extra layouts in addition to the built-in "table". Order = display order.
   * @default []
   */
  layouts?: DataGridLayout<TRow>[];
  /** Hide the built-in "Table" entry. */
  hideTable?: boolean;
}
/**
 * Segmented control listing every available layout. Built-in "table"
 * always appears first unless `hideTable` is set.
 */
export declare function DataGridLayoutSwitcher<TRow = unknown>({ layouts, hideTable }: DataGridLayoutSwitcherProps<TRow>): import("react/jsx-runtime").JSX.Element | null;
//#endregion