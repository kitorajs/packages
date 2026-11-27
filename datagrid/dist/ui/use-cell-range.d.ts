import { CellRef } from "../types.js";
import { CellRange } from "@kitora/spreadsheet/core";
import * as React from "react";
//#region src/ui/use-cell-range.d.ts
/** The fill of a cell in the range: the design language's `table` selected fill, else the selected-row tint. */
export declare const RANGE_FILL_CLASS = "bg-[image:linear-gradient(var(--dk-table-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent)),var(--dk-table-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent)))] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]";
/** The focused cell's ring, inside the cell so a neighbour or the sticky header never hides it. */
export declare const CELL_FOCUS_CLASS = "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
export interface UseDataGridCellRangeOptions {
  enabled: boolean;
  /** Visible data row ids, top to bottom. */
  rowIds: readonly string[];
  /** Visible data column ids, in reading order. */
  columnIds: readonly string[];
  /** Whether the cell can be edited in place (its column has `meta.edit`, the adapter has `updateRow`, `canEdit` allows). */
  isEditable: (rowId: string, columnId: string) => boolean;
  /** The horizontal scroller around the table (auto-scroll during a drag). */
  scrollerRef: React.RefObject<HTMLElement | null>;
  /** The table (or grid) element: text direction, focus, the cell lookup. */
  tableRef: React.RefObject<HTMLElement | null>;
  /** Brings a row into view before its cell is focused (a virtual list mounts it first). Default: the cell scrolls itself into view. */
  revealRow?: (rowIndex: number) => void;
}
/** What `useDataGridCellRange` returns: the resolved range, focus and edit state, and the props to spread on the table, body and cells. */
export interface DataGridCellRange {
  /** The selection resolved against this grid's axes. */
  range: CellRange | null;
  /** The cell with the tab stop (the focused cell, else the first one). */
  tabCell: CellRef | null;
  /** The cell being edited in place, if any. */
  editingCell: CellRef | null;
  setEditing: (cell: CellRef, editing: boolean) => void;
  cellProps: (rowId: string, columnId: string) => Record<string, unknown>;
  /** Which outer edges of the range this cell sits on, for the outline (null when outside the range). */
  outlineOf: (rowId: string, columnId: string) => {
    top: boolean;
    bottom: boolean;
    start: boolean;
    end: boolean;
  } | null;
  inRange: (rowId: string, columnId: string) => boolean;
  tableProps: Record<string, unknown>;
  bodyProps: Pick<React.HTMLAttributes<HTMLElement>, 'onPointerDown' | 'onPointerUp' | 'onPointerMove' | 'onPointerCancel' | 'onClick' | 'onContextMenu'>;
  /** Selects the cells a paste landed on, as indexes into the axes. */
  selectRange: (range: CellRange) => void;
  /** True when a row click must not run its row-level behaviour (a range drag just ended, or a Shift-click on a data cell). */
  consumeRowClick: (event: React.MouseEvent) => boolean;
}
/** Spreadsheet-style cell range selection for a grid renderer: focused cell, drag, Shift-click and Shift+keys ranges, and the edit hand-off. */
export declare function useDataGridCellRange({ enabled, rowIds, columnIds, isEditable, scrollerRef, tableRef, revealRow }: UseDataGridCellRangeOptions): DataGridCellRange;
//#endregion