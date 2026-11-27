import "@kitora/keyboard";
//#region src/keyboard/commands.d.ts
/** Command ids, namespaced `datagrid.` (K125). */
export declare const DATAGRID_COMMANDS: {
  readonly focusSearch: "datagrid.focusSearch";
  readonly openFilters: "datagrid.openFilters";
  readonly openViews: "datagrid.openViews";
  readonly openColumns: "datagrid.openColumns";
  readonly openSort: "datagrid.openSort";
  readonly showShortcuts: "datagrid.showShortcuts";
  readonly selectAll: "datagrid.selectAll";
  readonly clearSelection: "datagrid.clearSelection";
  readonly cellUp: "datagrid.cellUp";
  readonly cellDown: "datagrid.cellDown";
  readonly cellLeft: "datagrid.cellLeft";
  readonly cellRight: "datagrid.cellRight";
  readonly cellRowStart: "datagrid.cellRowStart";
  readonly cellRowEnd: "datagrid.cellRowEnd";
  readonly cellGridStart: "datagrid.cellGridStart";
  readonly cellGridEnd: "datagrid.cellGridEnd";
  readonly cellPageUp: "datagrid.cellPageUp";
  readonly cellPageDown: "datagrid.cellPageDown";
  readonly extendRangeUp: "datagrid.extendRangeUp";
  readonly extendRangeDown: "datagrid.extendRangeDown";
  readonly extendRangeLeft: "datagrid.extendRangeLeft";
  readonly extendRangeRight: "datagrid.extendRangeRight";
  readonly extendRangeRowStart: "datagrid.extendRangeRowStart";
  readonly extendRangeRowEnd: "datagrid.extendRangeRowEnd";
  readonly extendRangeGridStart: "datagrid.extendRangeGridStart";
  readonly extendRangeGridEnd: "datagrid.extendRangeGridEnd";
  readonly extendRangePageUp: "datagrid.extendRangePageUp";
  readonly extendRangePageDown: "datagrid.extendRangePageDown";
  readonly selectRowCells: "datagrid.selectRowCells";
  readonly selectAllCells: "datagrid.selectAllCells";
  readonly clearCellRange: "datagrid.clearCellRange";
  readonly editCell: "datagrid.editCell";
  readonly undo: "datagrid.undo";
  readonly redo: "datagrid.redo";
};
/**
 * A cell-range move: the arrow (or Home, End, PageUp, PageDown) key it stands for, read through the keyboard
 * kit's `gridMove` with the grid's text direction (so Left and Right swap under RTL), whether Ctrl / Cmd is
 * part of it (Home / End to the grid's corners) and whether it extends the range from its anchor (Shift).
 */
export interface CellMoveKey {
  key: 'ArrowUp' | 'ArrowDown' | 'ArrowLeft' | 'ArrowRight' | 'Home' | 'End' | 'PageUp' | 'PageDown';
  corner: boolean;
  extend: boolean;
}
/** What a cell-range command asks the grid to do. */
export type CellAction = ({
  type: 'move';
} & CellMoveKey) | {
  type: 'selectRow';
} | {
  type: 'selectAll';
} | {
  type: 'clear';
} | {
  type: 'edit';
};
/** The scope token a grid puts on each focusable data cell; the cell keys fire only while one has focus. */
export declare const cellScopeOf: (gridScope: string) => string;
//#endregion