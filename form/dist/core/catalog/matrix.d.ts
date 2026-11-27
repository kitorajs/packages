//#region src/core/catalog/matrix.d.ts
/** One matrix answer: a single column value or, in multi mode, the chosen column values. */
export type MatrixAnswer = string | readonly string[];
/** A matrix field's value: each row key mapped to its answer (absent while unanswered). */
export type MatrixValue = Readonly<Record<string, MatrixAnswer | undefined>>;
/** Rows of `rows` that have an answer (a non-empty string or a non-empty list). */
export declare function matrixAnswered(value: MatrixValue | undefined, rows: readonly string[]): number;
/** `matrixRows` validator argument: which rows exist, and `"all"` or a minimum count that must be answered. */
export interface MatrixRowsArgs {
  rows: string[];
  required: "all" | number;
}
/** A permission matrix's value: role → resource → granted actions, in the order of the field's `actions` list. */
export type PermissionValue = Readonly<Record<string, Readonly<Record<string, readonly string[]>>>>;
/** Tri-state of a header checkbox: every covered cell has every action, none has any, or a mix. */
export declare const PERMISSION_STATES: readonly ["all", "none", "mixed"];
/** A header checkbox's tri-state: `all`, `none` or `mixed` (see {@link PERMISSION_STATES}). */
export type PermissionState = (typeof PERMISSION_STATES)[number];
/** Add or remove one action on one (role, resource) cell. `order` (the field's actions) keeps a stable order. */
export declare function togglePermission(v: PermissionValue, role: string, resource: string, action: string, order?: readonly string[]): PermissionValue;
/** Grant (`on`) or revoke every action on every resource of one role. */
export declare function setPermissionRow(v: PermissionValue, role: string, resources: readonly string[], actions: readonly string[], on: boolean): PermissionValue;
/** Grant (`on`) or revoke every action on one resource for every role. */
export declare function setPermissionColumn(v: PermissionValue, roles: readonly string[], resource: string, actions: readonly string[], on: boolean): PermissionValue;
/** Header state over the cells `roles × resources` for `actions`. */
export declare function permissionCellState(v: PermissionValue, roles: readonly string[], resources: readonly string[], actions: readonly string[]): PermissionState;
//#endregion