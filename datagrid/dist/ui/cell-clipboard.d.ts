import { DataGridColumn } from "../types.js";
import { CellRange, ClipboardCodec } from "@kitora/spreadsheet/core";
//#region src/ui/cell-clipboard.d.ts
/** What a copy took: the cell range, the selected rows, or the focused cell. */
export declare const COPY_SOURCES: readonly ["range", "rows", "cell"];
/** What a copy took: one of `COPY_SOURCES`. */
export type CopySource = (typeof COPY_SOURCES)[number];
export interface CopyInput<TRow> {
  /** Visible data rows in display order (the range's row axis). */
  rows: readonly {
    id: string;
    row: TRow;
  }[];
  /** Visible data columns in reading order (the range's column axis). */
  columns: readonly DataGridColumn<TRow>[];
  /** The cell range as indexes into `rows` × `columns`, if any. */
  range: CellRange | null;
  /** Selected row ids (`selectedIds`). */
  selectedIds: readonly string[];
  /** The focused cell as indexes, if any. */
  focus: {
    row: number;
    col: number;
  } | null;
  /** Put the header labels on the first line. */
  headers: boolean;
  /** Force a source instead of the priority (the context menu's "Copy cells" / "Copy rows"). */
  source?: CopySource;
}
export interface CopyResult {
  source: CopySource;
  /** The cell texts, header line included when asked for. */
  lines: string[][];
  /** Data rows and columns copied (headers not counted). */
  rows: number;
  cols: number;
}
/** Which cells a copy takes and their texts; null when there is nothing to copy. */
export declare function copyBlock<TRow>({ rows, columns, range, selectedIds, focus, headers, source }: CopyInput<TRow>): CopyResult | null;
/** A copy result as clipboard text through the codec (the spreadsheet kit's TSV by default). */
export declare function encodeCopy(result: CopyResult, codec: ClipboardCodec): string;
/** "Copied 3 rows by 2 columns" (or "Copied 1 cell"). */
export declare function describeCopy(result: CopyResult): string;
/** Why a pasted cell was not written: no `meta.edit` on its column, `canEdit` / `canRead` false for its row, or a value its editor does not accept. */
export declare const PASTE_SKIP_REASONS: readonly ["not-editable", "read-only", "invalid"];
/** Why a pasted cell was skipped: one of `PASTE_SKIP_REASONS`. */
export type PasteSkipReason = (typeof PASTE_SKIP_REASONS)[number];
/** One pasted cell that was not written: its row, column and why. */
export interface PasteSkip {
  rowId: string;
  columnId: string;
  reason: PasteSkipReason;
}
/** What `onPaste` receives: how many cells were written and which were skipped, with why. */
export interface DataGridPasteResult {
  applied: number;
  skipped: PasteSkip[];
}
/** One row's share of a paste: the merged patch, the cells it writes, and the row before the write (undo builds on it). */
export interface PasteRowWrite<TRow> {
  rowId: string;
  row: TRow;
  patch: Partial<TRow>;
  columnIds: string[];
}
/** A planned paste: the cells it lands on, the per-row patches to write, and the result to report. */
export interface PastePlan<TRow> {
  /** The cells the block landed on (tiled, clipped at the last visible row and column). */
  target: CellRange;
  writes: PasteRowWrite<TRow>[];
  result: DataGridPasteResult;
}
export interface PasteInput<TRow> {
  text: string;
  codec: ClipboardCodec;
  /** Visible data rows in display order. */
  rows: readonly {
    id: string;
    row: TRow;
  }[];
  /** Visible data columns in reading order. */
  columns: readonly DataGridColumn<TRow>[];
  /** Where the block lands: the range, or the focused cell as a one-cell range. */
  dest: CellRange;
}
/**
 * Plans a paste without writing anything: the block decoded by the codec lands from `dest`'s top-left cell,
 * tiled when `dest` is a whole multiple of it and clipped at the last visible row and column (the spreadsheet
 * kit's `pasteTarget`; no new rows). A cell is written only when its column has `meta.edit`, its row passes
 * `meta.canEdit` (and `meta.canRead`), and its text coerces; each row's cells become one patch, the merge of
 * the columns' `meta.edit.patch(value)`. Null for an empty clipboard.
 */
export declare function planPaste<TRow>({ text, codec, rows, columns, dest }: PasteInput<TRow>): PastePlan<TRow> | null;
/** "Pasted 12 cells, skipped 2" (or "Pasted 1 cell"). */
export declare function describePaste(result: DataGridPasteResult): string;
//#endregion