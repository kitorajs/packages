import { ColumnEditValue, DataGridColumn } from "../types.js";
//#region src/ui/editable-cell.d.ts
interface Props<TRow> {
  /** The cell's row. */
  row: TRow;
  /** The row's index on the page. */
  rowIndex: number;
  /** The row's id, for the update. */
  rowId: string;
  /** The column; its `meta.edit` picks the editor and builds the patch. */
  col: DataGridColumn<TRow>;
  /**
   * Controlled editing (a grid with `cellSelection` starts an edit from Enter, F2 or a click on the focused
   * cell). Leave undefined for the cell's own state: double-click to edit, as before.
   */
  editing?: boolean;
  /** Every start and end of an edit (commit, cancel, blur), controlled or not. */
  onEditingChange?: (editing: boolean) => void;
  /** The display button's tab order; a grid with `cellSelection` sets -1 so the cell itself is the one tab stop. */
  tabIndex?: number;
  /** The display button's own `aria-describedby`; the grid's edit hint is added to it (unless the cell is the focus target). */
  'aria-describedby'?: string;
}
/**
 * Default `meta.edit.read`: the row's own `[key]` property as an editor value.
 * Strings and numbers pass through, `null` / `undefined` stay empty, anything
 * else is stringified; a non-object row or a missing key reads as empty.
 */
export declare function readOwnField(row: unknown, key: string): ColumnEditValue | undefined;
/**
 * Whether a cell of `col` in `row` can be edited: the column has `meta.edit`, the adapter can `updateRow`, and
 * `meta.canRead` / `meta.canEdit` allow it for the row. What `EditableCell` draws an editor for, and what a grid with
 * `cellSelection` names the edit hint on.
 */
export declare function canEditCell<TRow>(row: TRow, col: DataGridColumn<TRow>, canUpdate: boolean): boolean;
/**
 * Wraps a cell in a click-to-edit control when `col.meta.edit` is set.
 * Enter commits via `mutators.updateRow`. Esc cancels. Blur commits.
 */
export declare function EditableCell<TRow>({ row, rowIndex, rowId, col, editing: editingProp, onEditingChange, tabIndex, 'aria-describedby': describedBy }: Props<TRow>): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};