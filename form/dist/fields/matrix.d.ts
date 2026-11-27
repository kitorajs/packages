import { PermissionValue } from "../core/catalog/matrix.js";
import "../core/index.js";
import { BaseFieldProps } from "./fields.js";
//#region src/fields/matrix.d.ts
/** A row, column, role, resource or action: a bare key or a key with its label. */
export type MatrixItem = string | {
  value: string;
  label: string;
};
/** Below this viewport width (Tailwind `sm`) an `auto` matrix shows one question per row. */
export declare const MATRIX_STACK_QUERY = "(max-width: 639px)";
/** Matrix layouts: `auto` (table, stacked on narrow screens), `table` or `stacked`. Canonical list. */
export declare const MATRIX_LAYOUTS: readonly ["auto", "table", "stacked"];
/** How a matrix lays out its rows (see {@link MATRIX_LAYOUTS}). */
export type MatrixLayout = (typeof MATRIX_LAYOUTS)[number];
export interface MatrixFieldProps extends BaseFieldProps {
  /** The questions, one row each; a row's key is its key in the value. */
  rows: MatrixItem[];
  /** The answer columns; a column's value is what a row stores. */
  columns: MatrixItem[];
  /**
   * Whether a row takes several columns (checkboxes, value `{ row: col[] }`) instead of one (radios).
   * @default false
   */
  multiple?: boolean;
  /** How many rows must be answered: `"all"` or a count (a `matrixRows` model rule). */
  requiredRows?: "all" | number;
  /**
   * How rows are laid out; `auto` stacks one question per row on narrow screens.
   * @default "auto"
   */
  layout?: MatrixLayout;
}
/** A matrix / Likert question: one radio (or checkbox) per row × column cell. */
export declare function MatrixField({ name, rows, columns, multiple, requiredRows, layout, ...rest }: MatrixFieldProps): import("react/jsx-runtime").JSX.Element;
export interface PermissionMatrixFieldProps extends BaseFieldProps {
  /** The roles, one row group each; a role's key is a top-level key of the value. */
  roles: MatrixItem[];
  /** The resources each role is granted actions on. */
  resources: MatrixItem[];
  /** The actions, one checkbox column each; granted actions are stored in this order. */
  actions: MatrixItem[];
  /**
   * Grants a role already has from elsewhere (a parent role, a plan): shown
   * checked and read-only, and NOT part of the value (the value holds only
   * what this form grants).
   * @default {}
   */
  inherited?: PermissionValue;
}
/**
 * Roles × resources × actions. Rows are resources, column groups are roles,
 * each holding one narrow column per action (the action names appear once, in a
 * second header row, so three roles × three actions fit a ~500px column). Row headers grant/revoke every
 * action of a resource for every role; column headers do the same for a
 * role across resources; both are tri-state (all / none / mixed).
 */
export declare function PermissionMatrixField({ name, roles, resources, actions, inherited, ...rest }: PermissionMatrixFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion