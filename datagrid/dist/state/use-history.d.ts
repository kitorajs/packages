import { HistorySnapshot } from "@kitora/collab/core";
//#region src/state/use-history.d.ts
export interface DataGridHistoryState extends HistorySnapshot {
  /** Whether the grid has an edit history; false with `history={false}` or an adapter without `updateRow`. */
  enabled: boolean;
  /** Undoes the last edit; does nothing without history. */
  undo: () => void;
  /** Redoes the last undone edit; does nothing without history. */
  redo: () => void;
}
/** Reads the grid's edit history (entries, `canUndo`, `canRedo`) with `undo` and `redo`, for a toolbar or a history list. */
export declare function useDataGridHistory(): DataGridHistoryState;
//#endregion