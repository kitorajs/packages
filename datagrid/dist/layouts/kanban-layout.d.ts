import { DataGridLayout } from "./types.js";
//#region src/layouts/kanban-layout.d.ts
/** One kanban column: its group key, label and header accent. */
export interface KanbanColumnDef {
  /** Stable column key — should match the value returned by `groupBy`. */
  key: string;
  /** The column's header text. */
  label: string;
  /** Optional Tailwind class added to the column header pill. */
  accent?: string;
}
/** Options of `kanbanLayout`: how rows map to columns, the columns, the patch a drop writes, and the card's headline and subhead. */
export interface KanbanLayoutOptions<TRow, TPatch = Partial<TRow>> {
  /** Returns the kanban column key for a row. */
  groupBy: (row: TRow) => string;
  /** Static list of columns. Required so empty groups still render. */
  columns: KanbanColumnDef[];
  /**
   * Build the patch passed to `mutators.updateRow` when a row is dropped
   * into a new column. Default: `(key) => ({ [field]: key })` — but caller
   * supplies because the row field name isn't statically known.
   */
  patchFor: (columnKey: string) => TPatch;
  /** Which column id renders the card headline. Default: first visible column. */
  headlineColumnId?: string;
  /** Optional subhead column. */
  subheadColumnId?: string;
}
/**
 * Kanban layout — groups rows by an arbitrary key and lets the user drag
 * cards between columns. Drop dispatches `mutators.updateRow(id, patchFor(key))`
 * for every moved card.
 *
 * Built on the DnD kit (`@kitora/dnd`): columns are container targets, cards
 * are draggables (no in-column order: a column's order is the data's).
 * A selected card drags the whole selection (a stack with a count badge).
 * Keyboard: Tab reaches the board once, arrows walk the cards, Space picks
 * one up, arrows step between columns, Space drops, Escape cancels; the
 * kit announces each step.
 */
export declare function kanbanLayout<TRow, TPatch = Partial<TRow>>(options: KanbanLayoutOptions<TRow, TPatch>): DataGridLayout<TRow>;
//#endregion