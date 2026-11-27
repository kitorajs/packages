import { SelectOption } from "./fields.js";
import { ComponentType, ReactNode } from "react";
//#region src/fields/editable-grid.d.ts
/** Built-in cell editors. Any other editor is a component (`editor: MyEditor`). */
export declare const GRID_EDITORS: readonly ["text", "number", "select"];
/** A built-in cell editor from `GRID_EDITORS`: `"text"`, `"number"` or `"select"`. */
export type GridEditorKind = (typeof GRID_EDITORS)[number];
/** Props of a custom cell editor: the draft value, how to change it, commit/cancel. */
export interface CellEditorProps {
  /** The draft value being edited. */
  value: unknown;
  /** Called when the editor changes the draft, with the new value. */
  onChange: (value: unknown) => void;
  /** Writes the draft to the store and ends the edit. */
  commit: () => void;
  /** Drops the draft and ends the edit. */
  cancel: () => void;
  /** The column the cell belongs to. */
  column: GridColumn;
}
/** One column of an `EditableGrid`: the row key it edits, its header, editor and display. */
export interface GridColumn {
  /** Row key this column edits (`qty` → `<name>.<i>.qty`). */
  key: string;
  /** Header text; also the accessible name of the cell editors. */
  header: string;
  /** How a cell is edited: a built-in kind or a custom editor component; without it, a text input. */
  editor?: GridEditorKind | ComponentType<CellEditorProps>;
  /** For `select`. */
  options?: SelectOption[];
  /** Width in px (default {@link GRID_DEFAULT_COL_WIDTH}). */
  width?: number;
  /** Display of the stored value (default: the value as text; options show their label). */
  format?: (value: unknown) => ReactNode;
  /** Right-align (numbers). Default: true for `number`. */
  numeric?: boolean;
  /** Whether the column's cells cannot be edited (no edit, paste-clear or bulk edit). */
  readOnly?: boolean;
}
export interface EditableGridProps {
  /** The array field. */
  name: string;
  /** The columns, in display order. */
  columns: GridColumn[];
  /**
   * Scroll height of the body (px).
   * @default 360
   */
  height?: number;
  /**
   * Height of each row in px; also the virtualizer's row estimate.
   * @default 32
   */
  rowHeight?: number;
  /** Row value appended by paste past the end / the Add button. Default: an object with every column key empty. */
  newRow?: () => Record<string, unknown>;
  /**
   * Show selection checkboxes and the bulk-edit bar.
   * @default false
   */
  bulkEdit?: boolean;
  /** Accessible name of the grid. */
  label: string;
}
/** Grid layout defaults in px: column width, row height (also the virtualizer's estimate) and viewport height. */
export declare const GRID_DEFAULT_COL_WIDTH = 140;
/** Default row height of an `EditableGrid` in px. */
export declare const GRID_DEFAULT_ROW_HEIGHT = 32;
/** Default body scroll height of an `EditableGrid` in px. */
export declare const GRID_DEFAULT_HEIGHT = 360;
/** Rows rendered beyond the viewport on each side. */
export declare const GRID_OVERSCAN = 8;
/** Coerce pasted / typed text into a column's value type. */
export declare function coerceCell(column: GridColumn, text: string): unknown;
/** A virtualized, spreadsheet-style editor for an array field, with keyboard navigation, paste from spreadsheets, per-cell errors and bulk edit. */
export declare function EditableGrid({ name, columns, height, rowHeight, newRow, bulkEdit, label }: EditableGridProps): import("react/jsx-runtime").JSX.Element;
//#endregion