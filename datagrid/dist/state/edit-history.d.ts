import { ColumnEditValue, DataGridColumn } from "../types.js";
import { PastePlan } from "../ui/cell-clipboard.js";
import { HistorySnapshot } from "@kitora/collab/core";
//#region src/state/edit-history.d.ts
/** The default number of undo steps a grid keeps. */
export declare const DATAGRID_HISTORY_LIMIT = 100;
/** One row's share of a tracked change: the patch that undoes it and the patch that redoes it. */
export interface EditHistoryWrite<TRow> {
  rowId: string;
  before: Partial<TRow>;
  after: Partial<TRow>;
}
/** The grid's undo/redo history of edits: record a step, undo, redo, clear, and a subscribable snapshot. */
export interface DataGridEditHistory<TRow> {
  /** Records a change whose writes already succeeded, as one undo step labelled `label`. */
  track(label: string, writes: readonly EditHistoryWrite<TRow>[]): void;
  undo(): void;
  redo(): void;
  clear(): void;
  getSnapshot(): HistorySnapshot;
  subscribe(listener: () => void): () => void;
}
export interface EditHistoryOptions<TRow> {
  limit?: number;
  /** The provider's (optimistic) `updateRow`. */
  write: (rowId: string, patch: Partial<TRow>) => Promise<void>;
  /** Hears "Undo failed: …" / "Redo failed: …". */
  onFailure: (message: string) => void;
}
/**
 * Creates a grid edit history on the collab kit's command history; undo and redo write each row's patches through `write`, and a rejected write drops that step and the ones after it.
 */
export declare function createEditHistory<TRow>({ limit, write, onFailure }: EditHistoryOptions<TRow>): DataGridEditHistory<TRow>;
/** A column's current value as its editor sees it: `meta.edit.read`, else the row's own `[col.id]` field. */
export declare function editValueOf<TRow>(row: TRow, col: DataGridColumn<TRow>): ColumnEditValue;
/** "Edit Status", "Paste 12 cells", "Bulk edit Priority (8 rows)". */
export declare const historyLabel: {
  edit: (column: string) => string;
  paste: (cells: number) => string;
  bulkEdit: (column: string, rows: number) => string;
};
/**
 * Writes a planned paste through `update` (the provider's optimistic `updateRow`) and records the rows that
 * were written as one undo step, so `DataGrid` and `DataGridVirtual` track a paste the same way.
 */
export declare function pasteWriter<TRow>(update: ((rowId: string, patch: Partial<TRow>) => Promise<void>) | undefined, history: DataGridEditHistory<TRow> | null, columns: readonly DataGridColumn<TRow>[]): (plan: PastePlan<TRow>) => Promise<void>;
//#endregion