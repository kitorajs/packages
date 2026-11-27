import { CellAction } from "./commands.js";
//#region src/keyboard/use-cell-shortcuts.d.ts
export interface UseDataGridCellShortcutsOptions {
  /** Off → nothing registers (a grid without `cellSelection`). */
  enabled: boolean;
  /** The grid's scope name (`datagrid-<n>`); the cell and range tokens derive from it. */
  scope: string;
  /** Runs one cell-range action for this grid. */
  onAction: (action: CellAction) => void;
  /** Whether the grid has a cell range now (Escape clears it before the row selection). */
  hasRange: boolean;
}
/**
 * Registers the cell-range keys (arrows, Shift+arrows, Mod+A, Escape …) of a grid with `cellSelection` as keyboard kit commands that fire only while one of its cells has focus.
 */
export declare function useDataGridCellShortcuts({ enabled, scope, onAction, hasRange }: UseDataGridCellShortcutsOptions): void;
//#endregion