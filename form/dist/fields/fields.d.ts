import { Cond, Expr, Json, OnStale, OptionItem, OptionsSource, Validator, WhenDisabled, WhenHidden } from "../core/model/types.js";
import { EmptyPolicy, Sensitivity } from "../core/types.js";
import { NumberEmpty } from "../core/number.js";
import "../core/index.js";
import { CondObject, ConfirmChange, FieldView } from "../react/hooks.js";
import "../react/index.js";
import { Responsive, Span } from "./layout-model.js";
import { LabelSlotProps } from "./field-help.js";
import { Adornment } from "./field-shell.js";
import { AutoComplete } from "./autocomplete.js";
import { CreateRelatedSpec } from "./form-dialog.js";
import { Mask } from "@kitora/primitives/core";
import { InputHTMLAttributes, ReactNode, Ref, TextareaHTMLAttributes } from "react";
//#region src/fields/fields.d.ts
export interface BaseFieldProps extends LabelSlotProps {
  /** Dot path of the value in the form (`"address.city"`); also the native `name` it posts under. */
  name: string;
  /** Label shown with the control. */
  label?: ReactNode;
  /** Help text under the label, linked to the control through `aria-describedby`. */
  description?: ReactNode;
  /** `true`, a message string, or a condition expression (`requiredIf`). Enforced, not decorative. */
  required?: boolean | string | CondObject;
  /** Error message shown when a required field is empty, in place of the catalog's. */
  requiredMessage?: string;
  /**
   * G1 — confirm-before-change: gate the user's edit (`(next, prev) => true | false | Promise<boolean>`),
   * e.g. `confirm={(next) => next === false ? ask({ title: "Turn off?" }) : true}` with `useConfirm()`.
   * Code and server writes bypass it.
   */
  confirm?: ConfirmChange;
  /**
   * Gap E — a lens between the stored (wire) value and the control's value, e.g.
   * `view={views.commaList()}` on a multi-select stored as `"pos,web"`, or
   * `view={views.choice({ yes: true, no: false })}` on a radio stored as a boolean
   * (`views` in fields/views.ts). Dirty and the payload keep the stored shape.
   */
  view?: FieldView;
  /** Model rules — evaluated in the core, so the field hides/validates the same on a server. */
  visibleIf?: Cond;
  /** Model condition under which the field is disabled (see `whenDisabled` for the payload). */
  disabledIf?: Cond;
  /** Model condition under which the field shows its static value; it is still sent. */
  readOnlyIf?: Cond;
  /** What happens to the stored value when the field becomes inactive: `clear`, `keep` or `keep-and-send` (the model's default is `clear`). */
  whenHidden?: WhenHidden;
  /** Validators run in the core; a failure is an error that blocks submit. */
  rules?: Validator[];
  /** Validators whose failures show as warnings; they do not block submit. */
  warn?: Validator[];
  /** Seeded when the field becomes active with no value. */
  default?: Json;
  /** Local/UI-only: validated, never sent. */
  local?: boolean;
  /** N6 — `"send"`: a disabled field (`disabledIf`) is still sent with its value; default `"omit"`. */
  whenDisabled?: WhenDisabled;
  /**
   * Gap H — where an empty value is inherited from: a chain of expressions, the first
   * non-empty wins (`[e.ref("base.label"), e.ctx("global.label")]`). Text fields show the
   * inherited value as their placeholder; `SwitchField tristate` shows it while unset.
   * The value itself stays empty (and `emptyPolicy: "omit"` keeps it out of the payload).
   */
  inherit?: readonly Expr[];
  /** Hint shown in the empty control. */
  placeholder?: string;
  /** Whether the control is disabled in the UI, on top of any `disabledIf`. */
  disabled?: boolean;
  /** Grid columns the field spans in the form layout, per breakpoint. */
  span?: Responsive<Span>;
  /** Mark as regulated data — value is redacted in `serialize({redact})` + analytics. */
  sensitive?: Sensitivity;
  /** How an empty value serializes (H28/D8): keep (default) / omit / null. */
  emptyPolicy?: EmptyPolicy;
  /** Mobile keyboard hint (M-series): "numeric" | "tel" | "email" | "decimal" | "url" | "search". */
  inputMode?: "text" | "numeric" | "tel" | "email" | "decimal" | "url" | "search";
  /** Browser autofill hint; text-like fields pick a default from their type (email → `email`). */
  autoComplete?: AutoComplete;
  /** Native limit AND a model rule (`maxLength`), so the server enforces it too. */
  maxLength?: number;
  /** Native limit AND a model rule (`minLength`). */
  minLength?: number;
  /** Native pattern (whole value) AND a model `pattern` rule. */
  pattern?: string;
  /** Whether the control takes focus on mount (native `autoFocus`). */
  autoFocus?: boolean;
  /** Adornment before the control (text-like fields); a function gets `{ valid, value }` (N11). */
  prefix?: Adornment;
  /** Adornment after the control (text-like fields); a function gets `{ valid, value }` (N11), e.g. a check once the format passes. */
  suffix?: Adornment;
  /** Show a `length / maxLength` counter (text-like fields), announced near the limit. */
  counter?: boolean;
}
/** Extra props of the input-based fields: native attributes merged LAST onto the control, and a forwarded ref. */
export interface TextInputProps extends BaseFieldProps {
  /** Native attributes for the input, applied last so they win over the field's own. */
  inputProps?: InputHTMLAttributes<HTMLInputElement>;
  /** Ref to the input element. */
  ref?: Ref<HTMLInputElement>;
  /**
   * Text direction of the control (H22 bidi isolation). Defaults to `"ltr"` for
   * values that are always left-to-right whatever the page language — emails,
   * URLs, phone numbers, numbers ({@link LTR_INPUT_TYPES}) — so an IBAN or an
   * address in an Arabic/Hebrew form does not reorder; give `dir="ltr"` to any
   * other such field (an IBAN, a code). The label and layout still follow the page.
   */
  dir?: TextDirection;
  /** Gap H — "fill from" / "use inherited" buttons for a field with an `inherit` chain (see {@link InheritActions}). */
  inheritActions?: InheritActions;
}
/**
 * Gap H — the two inherit affordances of a text field: copy the inherited value in
 * (`adopt`, shown while the field is empty and something is inherited) and go back
 * to inheriting (`inherit`, shown while it has its own value). Labels are the app's
 * ("Fill from Global", "Use region"); give only the ones the screen offers.
 */
export interface InheritActions {
  /** Label of the button that copies the inherited value in; shown while the field is empty and a value is inherited. */
  adopt?: ReactNode;
  /** Label of the button that clears the field's own value to inherit again; shown while it has one. */
  inherit?: ReactNode;
}
/** Text directions a control can force. */
export type TextDirection = "ltr" | "rtl" | "auto";
/** Single-line text input bound to a string path; `type` passes through (email, url, tel…). */
export declare function TextField({ name, type, ref, inputProps, dir, inheritActions, mask, ...rest }: TextInputProps & {
  /**
   * Native input type (`email`, `url`, `tel`…); it also picks the default `autoComplete` and direction.
   * @default "text"
   */
  type?: string;
  /** Input mask: formats while typing and stores only the raw characters typed into its slots; the field then posts through a hidden input. */
  mask?: Mask;
}): import("react/jsx-runtime").JSX.Element;
/**
 * A number. The stored value is a finite number or the `empty` value
 * (`undefined` by default, `null` with `empty="null"`) — never NaN.
 * The control is pickers' `NumberInput` spinbutton (↑/↓ step, Shift/PageUp for
 * ten, Home/End), committing on every keystroke like a native number input.
 */
export declare function NumberField({ name, empty, ref, inputProps, dir, ...rest }: TextInputProps & {
  /** How a cleared input is stored: `"undefined"` (the parser's default) or `"null"`. */
  empty?: NumberEmpty;
}): import("react/jsx-runtime").JSX.Element;
export interface TextareaFieldProps extends BaseFieldProps {
  /** Visible text rows; 3 when unset. */
  rows?: number;
  /** Native attributes for the textarea, applied last so they win over the field's own. */
  inputProps?: TextareaHTMLAttributes<HTMLTextAreaElement>;
  /** Ref to the textarea element. */
  ref?: Ref<HTMLTextAreaElement>;
}
/** Multi-line text bound to a string path. */
export declare function TextareaField({ name, rows, ref, inputProps, ...rest }: TextareaFieldProps): import("react/jsx-runtime").JSX.Element;
/** One choice of a select, radio group or similar option field. */
export interface SelectOption {
  /** Text or content shown for the choice. */
  label: ReactNode;
  /** Value stored in the form when chosen. */
  value: string;
}
export interface SelectFieldProps extends BaseFieldProps {
  /**
   * Static options, or a model options source computed in the core: an
   * expression (`e.lookup("operators", e.ref(".type"))`) or a named loader
   * `{ resource }`. Computed options re-evaluate when their dependencies change
   * and pair with `onStale` (the select then renders the record's options).
   */
  options: SelectOption[] | Exclude<OptionsSource, OptionItem[]>;
  /** What a computed-options select does with a value no longer offered: keep (flag), clear, or pick the first. */
  onStale?: OnStale;
  /** "+ New …" under the select: a nested form in a dialog; the created option is added and selected. Build with `relatedForm`. */
  createRelated?: CreateRelatedSpec;
}
/** Single select over static or model-driven options; `onStale` decides what happens when the current value leaves the option list. */
export declare function SelectField({ name, options: source, createRelated, onStale, ...rest }: SelectFieldProps): import("react/jsx-runtime").JSX.Element;
/** One checkbox bound to a boolean path. */
export declare function CheckboxField({ name, ...rest }: BaseFieldProps): import("react/jsx-runtime").JSX.Element;
/**
 * On/off switch bound to a boolean path (same value contract as `CheckboxField`).
 * Gap H — `tristate`: an UNSET value (`undefined`/`null`) is a third state, "inherit",
 * and the switch shows the field's `inherited` boolean instead of off; any click writes
 * an explicit boolean, and `store.inherit(path)` goes back to unset. The control carries
 * `data-inherit-state="inherit" | "override"` for the host's caption.
 */
export declare function SwitchField({ name, tristate, ...rest }: BaseFieldProps & {
  /**
   * Whether an unset value is a third "inherit" state that shows the field's inherited boolean.
   * @default false
   */
  tristate?: boolean;
}): import("react/jsx-runtime").JSX.Element;
//#endregion