import { CellRef, DataGridColumn } from "../types.js";
import { DataGridPasteResult, PastePlan } from "./cell-clipboard.js";
import { ActionItem } from "../actions/types.js";
import { CellRange, ClipboardCodec } from "@kitora/spreadsheet/core";
import * as React from "react";
//#region src/ui/use-cell-clipboard.d.ts
export interface UseDataGridCellClipboardOptions<TRow> {
  enabled: boolean;
  /** Visible data rows in display order (all of them, mounted or not). */
  rows: readonly {
    id: string;
    row: TRow;
  }[];
  /** Visible data columns in reading order. */
  columns: readonly DataGridColumn<TRow>[];
  /** The resolved cell range. */
  range: CellRange | null;
  /** The focused cell (the grid's tab stop). */
  focus: CellRef | null;
  /** The table: the clipboard events count only while focus is inside it. */
  tableRef: React.RefObject<HTMLElement | null>;
  /** Put the header labels on the first line of every copy. */
  copyHeaders?: boolean;
  /** How cells become clipboard text and back. Default the spreadsheet kit's `tsvCodec`. */
  codec?: ClipboardCodec;
  /** Every paste's result: cells written and cells skipped with why. */
  onPaste?: (result: DataGridPasteResult) => void;
  /** Hands a planned paste over for writing (the grid records it as one undo step); default writes with `updateRow`. */
  writePaste?: (plan: PastePlan<TRow>) => Promise<void>;
  /** Selects the cells a paste landed on. */
  onPasted?: (target: CellRange) => void;
}
export interface DataGridCellClipboard {
  /** The context menu's clipboard items for a grid with `cellSelection`. */
  menuActions: ActionItem[];
}
/** Copy and paste for a grid with `cellSelection`: copies the range, selected rows or focused cell, and pastes into editable cells through `updateRow`. */
export declare function useDataGridCellClipboard<TRow>({ enabled, rows, columns, range, focus, tableRef, copyHeaders, codec, onPaste, writePaste, onPasted }: UseDataGridCellClipboardOptions<TRow>): DataGridCellClipboard;
//#endregion