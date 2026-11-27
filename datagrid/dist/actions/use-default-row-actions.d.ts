import { ActionItem } from "./types.js";
//#region src/actions/use-default-row-actions.d.ts
/** Which built-in row actions `useDefaultRowActions` returns and how Edit and the confirm text work. */
export interface UseDefaultRowActionsOptions {
  /** Hide the "Edit" item (e.g. when there's no caller-side edit flow). Default: false. */
  hideEdit?: boolean;
  /** Override the Edit handler. Required to surface the Edit item — when
   *  the adapter has `updateRow` we still don't know WHAT to update, so
   *  the consumer wires the field-level edit. */
  onEdit?: <TRow>(row: TRow) => void;
  /** Hide the "Duplicate" item. */
  hideDuplicate?: boolean;
  /** Hide the "Delete" item. */
  hideDelete?: boolean;
  /** Pluralize message via row label (default: row id). */
  rowLabel?: <TRow>(row: TRow) => string;
}
/**
 * Auto-derived row-level actions from the adapter's mutator capabilities.
 *
 *   - `Edit`      — only when `onEdit` is supplied (the adapter provides
 *                   the mutator; the consumer provides the form)
 *   - `Duplicate` — when `mutators.duplicateRow` exists
 *   - `Delete`    — when `mutators.deleteRow` exists; opens ConfirmDialog
 *
 * Use this for both the ellipsis menu and the context menu to keep
 * behaviour consistent without hand-wiring per row.
 */
export declare function useDefaultRowActions<TRow>(options?: UseDefaultRowActionsOptions): (row: TRow) => ActionItem[];
//#endregion