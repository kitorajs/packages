import { RowDropMark, RowReorder, RowReorderMode, RowReorderOrientation } from "./use-row-reorder-dnd.js";
//#region src/state/use-drag-reorder.d.ts
/** Options of `useDataGridRowDragReorder`: the rows, selection, axis, commit handler, pill noun and where a drag may start. */
export interface UseRowDragReorderOptions {
  /** Off → returned `itemProps` are empty and nothing registers. */
  enabled: boolean;
  /** Ordered row ids of the current view. Required for drop-position math. */
  rowIds: readonly string[];
  /** Currently selected row ids. Drives selection-aware multi-drag. */
  selectedIds: readonly string[];
  /**
   * `'vertical'` for table-row / virt-row flows (drop above / below).
   * `'horizontal'` for card / media-grid flows (drop left / right).
   */
  orientation: RowReorderOrientation;
  /**
   * Commit handler. Receives the ids being moved in their original
   * document order + the `beforeRowId` they should land in front of
   * (`null` = end of list). Caller dispatches to the adapter.
   */
  onMove: (ids: string[], beforeRowId: string | null) => void;
  /**
   * Label noun used in the drag pill ("N rows" vs "N cards").
   * @default "row"
   */
  noun?: 'row' | 'card';
  /**
   * Where a drag may start: `'whole-row'` (default) or `'handle'`, only on the row's grip. A table with
   * `cellSelection` uses `'handle'`, so a press-and-drag over cells is always a cell range.
   */
  mode?: RowReorderMode;
}
/**
 * Drag-to-reorder rows or cards with a small "N rows" pill as the preview; a selected row drags the whole selection, and `onMove` gets the ids and the row they land before.
 */
export declare function useDataGridRowDragReorder({ enabled, rowIds, selectedIds, orientation, onMove, noun, mode }: UseRowDragReorderOptions): RowReorder;
/**
 * Returns true iff moving `ids` to land in front of `beforeRowId` would
 * leave the live order unchanged. Exposed for tests + power users who
 * want to suppress their own redundant dispatches.
 */
export declare function isNoOp(ids: string[], beforeRowId: string | null, rowIds: readonly string[]): boolean;
/**
 * Standard adapter dispatch helper — picks the best mutator for the
 * move based on what the adapter implements. Use in your `onMove`
 * callback when you don't need anything custom.
 *
 *   const dispatch = useDispatchRowMove(useDataGrid())
 *   // ...
 *   onMove: (ids, beforeId) => dispatch(ids, beforeId),
 *
 * Priority: `bulkMoveRows(ids, beforeId)` > N × `moveRow(id, beforeId)`.
 * No-op if neither mutator is available.
 */
export declare function dispatchRowMove<TRow>(mutators: {
  moveRow?: (rowId: string, beforeRowId: string | null) => Promise<void> | void;
  bulkMoveRows?: (rowIds: string[], beforeRowId: string | null) => Promise<void> | void;
}, ids: string[], beforeRowId: string | null): void;
//#endregion
export type { RowDropMark };