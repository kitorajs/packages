import * as React from "react";
//#region src/react/form-inputs.d.ts
/** What {@link HiddenInputs} posts: one string, or a list (one entry per item under the same `name`). */
export type HiddenInputsValue = string | readonly string[] | null | undefined;
export interface HiddenInputsProps {
  /** The form field name. Without it nothing is written. */
  name?: string | undefined;
  /**
   * The value: a string posts one `name=value` entry (`null` / `undefined` post an empty string, so the key is always there, as a
   * native text input does); a list posts one entry per item under the same `name` (the convention of the primitives' Select and
   * Combobox; `FormData.getAll(name)` reads it back), and an empty list posts nothing.
   */
  value: HiddenInputsValue;
  /** The `form` the inputs belong to (a control outside the `<form>` element). */
  form?: string | undefined;
  /** A disabled control posts nothing. */
  disabled?: boolean | undefined;
}
/** The hidden inputs that post a kit control's value with a form. Renders nothing without a `name`. */
export declare function HiddenInputs({ name, value, form, disabled }: HiddenInputsProps): React.ReactElement | null;
export interface RequiredProxyProps {
  /** Whether the control is required. Without it nothing is rendered. */
  required?: boolean | undefined;
  /** Whether the control has a value (the proxy is valid). */
  filled: boolean;
  /** The element a refused submit focuses; called when the browser reports the proxy invalid. */
  focusTarget?: ((proxy: HTMLInputElement) => HTMLElement | null | undefined) | undefined;
  /** The `form` the proxy belongs to. */
  form?: string | undefined;
  /** A disabled control is never required. */
  disabled?: boolean | undefined;
  /** Extra attributes for the proxy (a `data-slot` for styling hooks and tests). */
  "data-slot"?: string | undefined;
}
/**
 * `required` for a control that is not a native input: an invisible required text input whose value says whether the
 * control is filled. A plain form's submit is refused while it is empty, and the browser's `invalid` event moves focus
 * to the control (`focusTarget`) instead of the invisible proxy: the event is cancelled, so the browser neither focuses
 * the proxy nor anchors its message to it (an enclosing `Field`'s error says what is missing).
 *
 * Inside a primitives (or ui) `Field` it also is the Field's validation input, required or not, as the hidden input of a
 * Checkbox or a Select is: the Field reads its validity (`valueMissing` while required and empty, else valid), so a
 * `Form` submits a kit control's Field and refuses an empty required one. Outside a Field it renders only while required.
 */
export declare function RequiredProxy({ required, filled, focusTarget, form, disabled, "data-slot": slot }: RequiredProxyProps): React.ReactElement | null;
/** What {@link useFieldControl} takes: the control's id, value, name and flags, and what a refused submit focuses. */
export interface UseFieldControlParameters {
  /** The control's own id (else one is generated); a `Field`'s label points its `htmlFor` at it. */
  id?: string | undefined;
  /** The control's value, which the Field validates and a `Form` reads under the Field's `name`. */
  value: unknown;
  /** The control's own `name`; a Field's `name` wins, as it does for the primitives' controls. */
  name?: string | undefined;
  /** The control's own disabled and invalid flags; the Field's are added. */
  disabled?: boolean | undefined;
  invalid?: boolean | undefined;
  /** The element a refused submit focuses. Default: the element with the control's id. */
  focusTarget?: (() => HTMLElement | null | undefined) | undefined;
  /** Act as outside any Field: a part nested inside another control (a popover's panel) that the outer control binds. */
  ignoreField?: boolean | undefined;
}
/** What {@link useFieldControl} hands a kit control. */
export interface FieldControlBinding {
  /** Inside a primitives (or ui) `Field`. */
  inField: boolean;
  /** The id to put on the element the Field's label names (a trigger, a listbox, a text input). */
  id: string | undefined;
  /** The id of the Field's label, for an `aria-labelledby` that adds the control's own text (a trigger showing its value). */
  labelId: string | undefined;
  /** The ids of the Field's description and error, for `aria-describedby` (`undefined` outside a Field). */
  describedBy: string | undefined;
  /** The name to post under: the Field's, else the control's own. */
  name: string | undefined;
  disabled: boolean;
  invalid: boolean;
}
/**
 * A kit control's part in an enclosing `Field`: its id is the one the Field's label points at, the Field's
 * description and error describe it, the Field's `disabled`, `invalid` and `name` reach it, and it is registered with the
 * Field and the `Form` (`useRegisterFieldControl`) so a `Form` reads its value and focuses it on a refused submit. Pair it
 * with `HiddenInputs` (posting) and `RequiredProxy` (`required`, and the Field's validation input). Outside a Field it
 * hands back the control's own props unchanged.
 */
export declare function useFieldControl(params: UseFieldControlParameters): FieldControlBinding;
//#endregion