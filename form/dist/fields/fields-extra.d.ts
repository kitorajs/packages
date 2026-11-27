import { BaseFieldProps, SelectOption, TextInputProps } from "./fields.js";
import { AsyncSelectAction } from "./async-select.js";
//#region src/fields/fields-extra.d.ts
/**
 * A password. `autoComplete` defaults to `current-password`, or `new-password`
 * with `new` (signup / change-password), so password managers save and fill
 * the right credential.
 */
export declare function PasswordField({ name, new: isNew, ref, inputProps, ...rest }: TextInputProps & {
  /**
   * Whether this is a new password (signup, change password): sets `autoComplete="new-password"` instead of `current-password`.
   * @default false
   */
  new?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** Radio group bound to a string path. */
export declare function RadioGroupField({ name, options, ...rest }: BaseFieldProps & {
  /** The choices, one radio each, in order. */
  options: SelectOption[];
}): import("react/jsx-runtime").JSX.Element;
/** Range slider bound to a number path. */
export declare function SliderField({ name, min, max, step, ...rest }: BaseFieldProps & {
  /**
   * Lowest value; the thumb rests here while the field holds no number.
   * @default 0
   */
  min?: number;
  /**
   * Highest value.
   * @default 100
   */
  max?: number;
  /**
   * Distance between selectable values.
   * @default 1
   */
  step?: number;
}): import("react/jsx-runtime").JSX.Element;
/** One-time-code input of `length` cells, bound to one string path (pickers' `OtpField`: paste, autofill spread, arrows, Backspace walking back). */
export declare function OTPField({ name, length, ...rest }: BaseFieldProps & {
  /**
   * Number of cells (characters in the code).
   * @default 6
   */
  length?: number;
}): import("react/jsx-runtime").JSX.Element;
/** One choice of a `ComboboxField`. */
export interface ComboOption {
  /** Value stored in the form when chosen. */
  value: string;
  /** Text shown in the list and in the input; also what free text is matched against. */
  label: string;
  /** Secondary text shown beside the label in the list. */
  hint?: string;
}
export interface ComboboxFieldProps extends BaseFieldProps {
  /** The choices, searched by label as the user types. */
  options: ComboOption[];
  /**
   * N11 — "pick or type", the static twin of `AsyncSelectField freeText`: the typed
   * text IS the value unless it exactly matches an option's label, which stores
   * that option's value (the input then shows the label). The collections
   * `Combobox` in its free-text mode, on every surface (typing needs no sheet).
   * @default false
   */
  freeText?: boolean;
  /** N11 — an action row under the list: `run` resolves a new option, which is selected. Implies the free-text mode. */
  action?: AsyncSelectAction;
}
/** Searchable single select over a static option list; `freeText` / `action` switch to the free-text combobox. */
export declare function ComboboxField({ freeText, action, ...props }: ComboboxFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion