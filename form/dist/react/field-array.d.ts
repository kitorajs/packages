import { Expr, Json, JsonObject, Node, RowAction, Text, Validator } from "../core/model/types.js";
import { ArrayApi, ArrayRow, FormStore, RemoveGuard } from "../core/store.js";
import "../core/index.js";
import { DragSeam, ReorderHandle } from "./reorder.js";
import { ExitOptions } from "./presence.js";
import { ReactElement, ReactNode } from "react";
//#region src/react/field-array.d.ts
/** Repeater layouts. `stack`: each row a labelled group · `table`: header row + labelled cells · `cards`: titled groups. */
export declare const ARRAY_LAYOUTS: readonly ["stack", "table", "cards"];
/** One of {@link ARRAY_LAYOUTS}: how a `<FieldArray>` lays out its rows. */
export type ArrayLayout = (typeof ARRAY_LAYOUTS)[number];
/** A row in the render-prop API: id/index/value plus `scope(children)`, which renders children in this row's scope. */
export interface FieldArrayRow<Row = unknown> extends ArrayRow<Row> {
  scope: (children: ReactNode) => ReactElement;
}
/** What a render-prop child receives: typed rows and the array operations. */
export interface FieldArrayApi<Row = unknown> extends Omit<ArrayApi<Row>, "rows" | "idToIndex"> {
  rows: ReadonlyArray<FieldArrayRow<Row>>;
}
export interface FieldArrayProps {
  /** Array path; relative-capable (`.parts` inside a row). */
  name: string;
  /** The row template (elements), or a render function for custom layouts. */
  children: ReactNode | ((api: FieldArrayApi) => ReactNode);
  /** Row-count bounds: compile to minItems/maxItems and gate Add / remove with an `aria-disabled` reason. */
  min?: number;
  /** Most rows allowed: compiles to maxItems and gates Add / Duplicate / Insert with an `aria-disabled` reason. */
  max?: number;
  /** What Add / insertBelow append: a JSON value (recorded in the model) or a factory (presentation only). */
  newRow?: Json | (() => unknown);
  /** Accessible name of the list ("Line items"); recorded in the model. */
  label?: string;
  /** Name of one row for row labels and action labels ("Line item" → "Line item 2 of 5", "Remove line item 2"). Default: `label`. */
  rowLabel?: string;
  /**
   * How the rows are laid out: labelled groups, a table with a header row, or titled cards.
   * @default "stack"
   */
  layout?: ArrayLayout;
  /** `cards` layout: an expression evaluated in each row's scope (e.g. `{ var: ".name" }`) used as the card title. */
  rowTitle?: Expr;
  /** Model text for the Add button and the empty state (AutoForm renders them; JSX passes them to `FieldArray.Add`/`Empty`). */
  addLabel?: Text;
  /** Model text shown while the array has no rows (rendered by `FieldArray.Empty` and AutoForm). */
  emptyText?: Text;
  /**
   * Reason a Remove is disabled at `min`, and the validation issue below it; `{n}` = `min`.
   * Recorded in the model. Default "At least {n} required" (no row noun: a label cannot be pluralized safely).
   */
  minMessage?: Text;
  /** Reason Add / Duplicate / Insert are disabled at `max`, and the issue above it; `{n}` = `max`. Recorded in the model. */
  maxMessage?: Text;
  /**
   * Array-level rules recorded in the model (serializable, also run on a server):
   * cross-row cardinality (`v.exactlyOne(".cover")`, `v.atMost(2, ".primary")`)
   * and `v.unique(".email")`. They report at the array (shown under it) and on
   * the conflicting rows' fields.
   */
  rules?: Validator[];
  /** Extra presentation props recorded on the model node (e.g. `{ addMenu }`). */
  props?: JsonObject;
  /** Class of the array-level error line (a failing `rules` / `min` / `max` issue). */
  errorClassName?: string;
  /** Classes for the array's container element. */
  className?: string;
  /** Classes for each row's wrapper. */
  rowClassName?: string;
  /** Keyboard reorder: a handle per row (Space grab, arrows move, Space drop, Escape cancel) with announcements. */
  reorder?: boolean;
  /** Pointer-drag provider for the handles and rows (the styled catalog passes `dndKitDrag()`); keyboard reorder works without it. */
  drag?: DragSeam;
  /** With `reorder`: the handle rendered at the start of each row (default a bare `<FieldArray.ReorderHandle />`); a styled catalog passes its own. */
  handle?: ReactNode;
  /**
   * Referential integrity: asked before a row is removed —
   * block it with a reason, or cascade/nullify first (`referenceGuard` builds
   * one). Registered with `store.guardRemove` while the array is mounted, so it
   * also guards `form.array(name).remove()` called from anywhere.
   */
  removeGuard?: RemoveGuard;
  /**
   * Animate a removed row out (L2): its element stays in place, inert, with
   * `data-state="exiting"` and its last values, until its CSS animations finish
   * (`waitForExit`, capped by `timeoutMs`), then leaves. Only the DOM lingers —
   * the row is gone from the store at once, so undo or re-adding mid-exit shows
   * the real row immediately (the lingering copy is dropped) and nothing posts
   * from it (its `name`s and `id`s are stripped).
   */
  exit?: boolean | ExitOptions;
}
/** Marks the lingering element of a removed row while it animates out. */
export declare const EXITING_ROW_ATTR = "data-exiting-row";
/** A row built from the template's field defaults (when `newRow` is omitted). `{}` when no child declares one. */
export declare function rowFromTemplate(children: readonly Node[]): Json;
/** The value Add/insertBelow appends at `path`: the mounted factory, else the model's `newRow`, else the template defaults. */
export declare function newRowFor(store: FormStore<object>, path: string): unknown;
/**
 * A component that stands in for `<FieldArray.RowActions>` in a row template (a styled wrapper
 * that renders it). The array reads such a child's flags into the model (`rowActions`) and gives
 * it the "Actions" table column, exactly as for RowActions itself; without the marker a styled
 * wrapper would be invisible to both and AutoForm would lose the row controls.
 */
export interface RowActionsSlot {
  /** Marker the array looks for; set it to `true` on the wrapper component. */
  rowActionsSlot: true;
}
declare function FieldArrayBase({ name, children, min, max, newRow, label, rowLabel: rowLabelProp, layout, rowTitle, addLabel, emptyText, minMessage, maxMessage, rules, props, errorClassName, className, rowClassName, reorder, drag, handle, removeGuard, exit }: FieldArrayProps): import("react/jsx-runtime").JSX.Element;
export interface RowActionsProps {
  /** Up/down buttons. */
  move?: boolean;
  /** Whether to show the Remove button. */
  remove?: boolean;
  /** Whether to show the Duplicate button (inserts a copy of the row below it). */
  duplicate?: boolean;
  /** Whether to show the Insert-below button (inserts a new row below it). */
  insertBelow?: boolean;
  /** Class of the group element (which also carries `data-row-actions` for layout selectors). */
  className?: string;
  /** Class of every action button; disabled ones carry `aria-disabled="true"` to style against. */
  buttonClassName?: string;
  /** Visible text per action; labels for assistive tech stay contextual ("Remove line item 2"). */
  text?: Partial<Record<RowAction | "moveUp" | "moveDown", ReactNode>>;
  /**
   * N5 — ask before removing a row (`useConfirm()` → "Are you sure?"): resolve `true` to
   * remove, `false` to keep it. Gets the row's index and current value. Remove guards
   * (`removeGuard`) still run after a yes; a sync guard is the place for rules, this is
   * for asking the person.
   */
  confirmRemove?: (row: {
    index: number;
    value: unknown;
  }) => boolean | Promise<boolean>;
}
/**
 * Per-row controls. Contextual labels ("Move line item 2 up"),
 * bounds from the array's `min`/`max` with an `aria-disabled` reason, focus
 * after remove handled by the array. Must render inside a FieldArray row.
 */
declare function RowActions({ move, remove, duplicate, insertBelow, className, buttonClassName, text, confirmRemove }: RowActionsProps): import("react/jsx-runtime").JSX.Element;
export interface FieldArrayAddProps {
  /** Array path (relative-capable). */
  to: string;
  /** Label of the button; the array's `addLabel` or the catalog's "Add" when omitted. */
  children?: ReactNode;
  /** Classes for the button. */
  className?: string;
  /** Rendered before the label (a styled catalog passes its "+" icon here so the default model label survives). */
  icon?: ReactNode;
  /** Override the value appended (default: the array's newRow). */
  value?: () => unknown;
}
/**
 * Append a row. Disabled (focusable, `aria-disabled`, reason described) at the
 * array's `max`. Renders anywhere inside the form; the array's focus-after-remove
 * lands here when the last row goes.
 */
declare function Add({ to, children, className, icon, value }: FieldArrayAddProps): import("react/jsx-runtime").JSX.Element;
/** Props of `<FieldArray.Empty>`. */
export interface FieldArrayEmptyProps {
  /** Array path (relative-capable). */
  to: string;
  /** Content shown while the array is empty; the array's `emptyText` when omitted. */
  children?: ReactNode;
  /** When set, the content is wrapped in a `<div>` with this class (only while empty, so no stray box remains). */
  className?: string;
}
/** Render `children` (or the node's `emptyText`) while the array at `to` has no rows. */
declare function Empty({ to, children, className }: FieldArrayEmptyProps): import("react/jsx-runtime").JSX.Element | null;
/**
 * The repeater: `<FieldArray name>` + `.RowActions` (inside the template) +
 * `.Add` / `.Empty` (anywhere in the form).
 */
export declare const FieldArray: typeof FieldArrayBase & {
  RowActions: typeof RowActions;
  Add: typeof Add;
  Empty: typeof Empty;
  ReorderHandle: typeof ReorderHandle;
};
//#endregion
export {};