import { JsonObject } from "../core/model/types.js";
import { FieldPath } from "../core/paths.js";
import { FormStore, SubmitContext } from "../core/store.js";
import { SubFormPick, SubFormValues, SubFormWrite } from "../core/sub-form.js";
import "../core/index.js";
import { UseFormConfig } from "../react/hooks.js";
import "../react/index.js";
import { SelectOption } from "./fields.js";
import { ReactElement, ReactNode } from "react";
import { SlotElementProps } from "@kitora/overlay";
//#region src/fields/form-dialog.d.ts
/** Dialog widths → the overlay kit's modal size step (`md` fits a short form, `lg` a stepped flow). */
export declare const FORM_DIALOG_SIZES: {
  readonly md: "md";
  readonly lg: "lg";
};
/** A `FormDialog` width: `md` (a short form) or `lg` (a stepped flow, a two-column body). */
export type FormDialogSize = keyof typeof FORM_DIALOG_SIZES;
/** Where a FormSheet slides in from. */
export declare const SHEET_SIDES: readonly ["right", "left", "top", "bottom"];
/** One side a `FormSheet` can slide in from (see {@link SHEET_SIDES}). */
export type SheetSide = (typeof SHEET_SIDES)[number];
/**
 * English texts of the dialog chrome — a view of the catalog's `dialog.*` keys
 * (core/messages.ts), kept for callers that read it. The dialog speaks the
 * form's locale; `submitLabel` / `cancelLabel` override per dialog.
 */
export declare const FORM_DIALOG_TEXT: {
  readonly submit: "Save";
  readonly pending: "Saving…";
  readonly cancel: "Cancel";
  readonly discardTitle: "Discard changes?";
  readonly discardBody: "You have unsaved changes. If you close now they will be lost.";
  readonly discard: "Discard";
  readonly keep: "Keep editing";
  readonly retry: "Try again";
};
export interface FormDialogProps<T extends object, R> {
  /** Heading of the dialog; also its accessible name. */
  title: ReactNode;
  /** Short text under the title. */
  description?: ReactNode;
  /** The element that opens the dialog (omit when `open` is controlled); focus returns to it on close. */
  trigger?: ReactElement<SlotElementProps>;
  /** Controlled open state; closing still goes through the discard guard. */
  open?: boolean;
  /** Called when the dialog opens or closes, with the new open state. */
  onOpenChange?: (open: boolean) => void;
  /** Config of the fresh store created on each open (`defaultValues`, `model`, `schema`, `autosave`…). */
  form: UseFormConfig<T>;
  /** Called on a valid submit, with the payload and the submit context; its result goes to `onSuccess` and the dialog closes. */
  onSubmit: (payload: T, ctx: SubmitContext) => R | Promise<R>;
  /** Called with the handler's result before the dialog closes. */
  onSuccess?: (result: R) => void;
  /** Text of the footer's Save button, in place of the catalog's `dialog.save`. */
  submitLabel?: ReactNode;
  /** Text of the footer's Cancel button, in place of the catalog's `dialog.cancel`. */
  cancelLabel?: ReactNode;
  /**
   * Show the footer's Save button (default true). Turn it off when the content
   * submits itself — a `<Wizard>` whose last step's nav is the submit — so the
   * dialog does not offer two ways to finish; Cancel stays.
   */
  submit?: boolean;
  /** Dialog width: `md` (default, a short form) or `lg` (a stepped flow, a two-column body). */
  size?: FormDialogSize;
  /** The footer's Save stays disabled until the form is complete (see `Form.Submit disableUntilComplete`). Default false. */
  disableUntilComplete?: boolean;
  /** Ask "Discard changes?" before closing a dirty form (default true). `false` closes at once and drops the draft. */
  confirmDiscard?: boolean;
  /** Fields, or a render function given the dialog's store. */
  children: ReactNode | ((form: FormStore<T>) => ReactNode);
}
/** A form in a centered modal dialog. */
export declare function FormDialog<T extends object, R = unknown>(props: FormDialogProps<T, R>): import("react/jsx-runtime").JSX.Element;
/** A form in a drawer (sheet) sliding in from `side` (default right). */
export declare function FormSheet<T extends object, R = unknown>(props: FormDialogProps<T, R> & {
  /** Side the sheet slides in from; right when unset (mirrored in RTL). */
  side?: SheetSide;
}): import("react/jsx-runtime").JSX.Element;
export interface SubFormDialogProps<T extends object, P extends FieldPath<T>> extends Omit<FormDialogProps<SubFormValues<T, P>, void>, "form" | "onSubmit" | "onSuccess"> {
  /** The parent form whose slice this dialog edits. */
  parent: FormStore<T>;
  /** The parent path edited; its current value seeds each open. */
  scope: P;
  /** Starting values when the parent has nothing at `scope` yet. */
  empty: SubFormValues<T, P>;
  /** Extra config of the scratch store (rules come from the JSX inside; `model`, `persist` draft…). */
  form?: Omit<UseFormConfig<SubFormValues<T, P>>, "defaultValues">;
  /** Extra parent writes in the same commit, e.g. `() => [{ path: "setupConfirmed", value: true }]`. */
  set?: (values: SubFormValues<T, P>) => readonly SubFormWrite<T>[];
  /** Called after the parent was written. */
  onCommit?: (values: SubFormValues<T, P>) => void;
  /**
   * Gap D — awaited inside the dialog's submit BEFORE the parent is written (a
   * mutation the modal runs before it closes). A throw keeps the dialog open with
   * the message in its status (a non-SubmitError is read with `mapErrors`) and
   * leaves the parent untouched.
   */
  onBeforeCommit?: (values: SubFormValues<T, P>) => void | Promise<void>;
  /**
   * G2 — app context for the sub-form's rules, read from the parent at open:
   * `(parent) => ({ tool: parent.tool })` lets the dialog's steps branch on a
   * parent field (`visibleIf={c.eq(e.ctx("method"), "vault")}`) without copying it into the slice.
   */
  parentContext?: (parent: T) => JsonObject;
}
/**
 * A FormDialog over a slice of a parent form (G3): each open seeds a scratch
 * store from the parent at `scope`; it can hold its own `<Wizard>` (pass
 * `submit={false}` so the wizard's last step is the only finish); submitting
 * writes the slice plus `set` into the parent as ONE undo step and ONE change
 * event; Cancel (or the discard guard) leaves the parent untouched.
 */
export declare function SubFormDialog<T extends object, P extends FieldPath<T>>({ parent, scope, empty, form, set, onCommit, onBeforeCommit, parentContext, ...dialog }: SubFormDialogProps<T, P>): import("react/jsx-runtime").JSX.Element;
/** Props of {@link PickSubFormDialog}: a sub-form over sibling top-level keys of the parent. */
export interface PickSubFormDialogProps<T extends object, K extends FieldPath<T>> extends Omit<FormDialogProps<SubFormPick<T, K>, void>, "form" | "onSubmit" | "onSuccess"> {
  /** The parent form whose keys this dialog edits. */
  parent: FormStore<T>;
  /** The top-level keys edited (one key = a single-value modal); their current values seed each open. */
  pick: readonly K[];
  /** Starting values for keys the parent does not hold yet. */
  empty: SubFormPick<T, K>;
  /** Extra config of the scratch store (`model`, `context`, `persist` draft…). */
  form?: Omit<UseFormConfig<SubFormPick<T, K>>, "defaultValues">;
  /** Extra parent writes in the same commit, e.g. `() => [{ path: "billingEnabled", value: true }]`. */
  set?: (values: SubFormPick<T, K>) => readonly SubFormWrite<T>[];
  /** Awaited before the parent is written; a throw keeps the dialog open with the message. */
  onBeforeCommit?: (values: SubFormPick<T, K>) => void | Promise<void>;
  /** Called after the parent was written. */
  onCommit?: (values: SubFormPick<T, K>) => void;
}
/**
 * Gap D: {@link SubFormDialog} over SIBLING
 * top-level keys instead of one object slice — a settings modal over three keys
 * of a flat GraphQL input, or a single-value modal (`pick={["webhookUrl"]}`).
 * Each open seeds a scratch store with exactly the picked keys; Save writes each
 * key the parent holds plus `set` as ONE undo step and ONE change event (whose
 * `paths` autosave reads); Cancel writes nothing.
 */
export declare function PickSubFormDialog<T extends object, K extends FieldPath<T>>({ parent, pick, empty, form, set, onBeforeCommit, onCommit, ...dialog }: PickSubFormDialogProps<T, K>): import("react/jsx-runtime").JSX.Element;
/** Props of {@link RowSubFormDialog}: a {@link SubFormDialog} whose slice is the scope it renders in. */
export interface RowSubFormDialogProps<Row extends object> extends Omit<FormDialogProps<Row, void>, "form" | "onSubmit" | "onSuccess"> {
  /** Starting values when the scope holds no object (normally never: a row always has one). */
  empty: Row;
  /** Extra config of the scratch store (`model`, `persist` draft…). */
  form?: Omit<UseFormConfig<Row>, "defaultValues">;
  /** Extra writes in the same commit, paths RELATIVE to the row: `() => [{ path: "granted", value: true }]`. */
  set?: (values: Row) => readonly SubFormWrite<Row>[];
  /** Called after the row was written. */
  onCommit?: (values: Row) => void;
  /** App context for the dialog's rules, read from the row at open: `(row) => ({ channel: row.channel })`. */
  rowContext?: (row: Row) => JsonObject;
}
/**
 * G3 inside a repeater: a sub-form over the ROW (or any scope) this dialog
 * renders in — a per-row "manual access" modal that edits the row in a scratch
 * store and, on Complete, writes the row plus `set` back as ONE undo step and
 * ONE change event. Render it inside the row (a `<FieldArray>` row template):
 * the row's path comes from the render scope, and the parent store from the
 * `<Form>` around it. `Row` types `empty`, `set` and the seed (a runtime path
 * cannot be typed, so the row's shape is the caller's claim, like a FieldArray
 * row type). Cancel leaves the row untouched.
 */
export declare function RowSubFormDialog<Row extends object>({ empty, form, set, onCommit, rowContext, ...dialog }: RowSubFormDialogProps<Row>): import("react/jsx-runtime").JSX.Element;
/**
 * What a select-like field needs to offer "+ New …": a button label and a
 * renderer for the dialog. Built by {@link relatedForm}, which keeps the
 * nested form's value type `T` inside (the select does not need to know it).
 */
export interface CreateRelatedSpec {
  /** Text of the "+ New …" button. */
  label: string;
  /** Renders the dialog, given its open state and the callback that adds and selects the created option. */
  render: (ctl: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (option: SelectOption) => void;
  }) => ReactNode;
}
/** Options of {@link relatedForm}: the nested form of a "+ New …" dialog and how it creates the record. */
export interface RelatedFormOptions<T extends object> {
  /** Button text, e.g. "New customer". */
  label: string;
  /** Dialog title; the `label` when unset. */
  title?: ReactNode;
  /** Config of the nested form's store. */
  form: UseFormConfig<T>;
  /** The nested form's fields. */
  fields: ReactNode;
  /** Create the record; resolve with the option to add and select (its server id as `value`). */
  onCreate: (values: T) => Promise<SelectOption>;
  /** Text of the dialog's submit button; the catalog's `dialog.create` when unset. */
  submitLabel?: ReactNode;
}
/** Build a {@link CreateRelatedSpec}: a FormDialog whose success adds and selects the created option. */
export declare function relatedForm<T extends object>(o: RelatedFormOptions<T>): CreateRelatedSpec;
/** The "+ New …" button and its dialog, rendered under a select-like field. */
export declare function CreateRelatedButton({ spec, disabled, onCreated }: {
  /** The button label and dialog, from {@link relatedForm}. */
  spec: CreateRelatedSpec;
  /** Whether the button is disabled. */
  disabled?: boolean;
  /** Called when the dialog created a record, with its option. */
  onCreated: (option: SelectOption) => void;
}): import("react/jsx-runtime").JSX.Element;
//#endregion