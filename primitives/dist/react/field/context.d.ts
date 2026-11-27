import { FieldStateFlags, FieldValidate, FieldValidationMode, FieldValidityData, FormErrors } from "../../core/field.js";
import { StateAttributesMapping } from "../types.js";
import * as React from "react";
//#region src/react/field/context.d.ts
/** The state every Field part exposes to `className`, `style` and `render`. */
export type FieldRootState = FieldStateFlags;
/** `data-valid` / `data-invalid` from the state's `valid`; spread into a part's `stateAttributesMapping`. */
export declare const fieldValidityMapping: StateAttributesMapping<{
  valid: boolean | null;
}>;
/** What a control tells its Field about itself so a Form can read, focus and validate it. */
export interface FieldControlRegistration {
  /** The element a failed submit focuses. */
  controlRef: React.RefObject<HTMLElement | null>;
  /** Reads the control's current value (otherwise `value` is used). */
  getValue?: (() => unknown) | undefined;
  /** The control's id: the key in the form's field map. */
  id?: string | undefined;
  value?: unknown;
}
export type RegisterFieldControl = (source: symbol, registration: FieldControlRegistration | undefined) => void;
/** The validation helpers of one Field, handed to its controls. */
export interface FieldValidation {
  /** Props every control gets (`aria-describedby`, `aria-invalid` while invalid). */
  getValidationProps: (externalProps?: Record<string, unknown>) => Record<string, unknown>;
  /** The same plus an `onChange` that validates according to the mode: for a native `<input>`. */
  getInputValidationProps: (externalProps?: Record<string, unknown>) => Record<string, unknown>;
  /** The native element whose constraint validity the Field reads. */
  inputRef: React.RefObject<HTMLInputElement | null>;
  /** Validate now with `value`; `revalidate` re-checks a field that is invalid after a change. */
  commit: (value: unknown, revalidate?: boolean) => void | Promise<void>;
}
export interface FieldRootContextValue {
  invalid: boolean | undefined;
  name: string | undefined;
  validityData: FieldValidityData;
  setValidityData: React.Dispatch<React.SetStateAction<FieldValidityData>>;
  disabled: boolean | undefined;
  touched: boolean;
  setTouched: (touched: boolean) => void;
  dirty: boolean;
  setDirty: (dirty: boolean) => void;
  filled: boolean;
  setFilled: (filled: boolean) => void;
  focused: boolean;
  setFocused: (focused: boolean) => void;
  validate: FieldValidate;
  validationMode: FieldValidationMode;
  validationDebounceTime: number;
  shouldValidateOnChange: () => boolean;
  state: FieldRootState;
  markedDirtyRef: React.RefObject<boolean>;
  registerFieldControl: RegisterFieldControl;
  /** Focus the registered control (a label of a group presses through to it). */
  focusControl: () => void;
  validation: FieldValidation;
}
/** The enclosing Field's context; with `optional = false` it throws outside a `Field.Root`. */
export declare function useFieldRootContext(optional?: boolean): FieldRootContextValue;
/** Whether `context` came from a `Field.Root` (the stand-in a control outside any Field reads has setters that do nothing). */
export declare function isInsideField(context: FieldRootContextValue): boolean;
/** One field as the enclosing Form keeps it. */
export interface FormFieldRecord {
  getValue: () => unknown;
  name: string | undefined;
  controlRef: React.RefObject<HTMLElement | null>;
  validityData: FieldValidityData;
  validate: (flushSync?: boolean) => void;
}
/** What a `Form` shares with the Fields inside it: their registry, the server errors, and the validation mode. */
export interface FormContextValue {
  formRef: React.RefObject<{
    fields: Map<string, FormFieldRecord>;
  }>;
  errors: FormErrors;
  clearErrors: (name: string | undefined) => void;
  validationMode: FieldValidationMode;
  submitAttemptedRef: React.RefObject<boolean>;
  /**
   * True for the stand-in a Field outside any Form reads (and the private scope such a Field makes for itself): there is no
   * form whose fields it shares, so the Field keeps its own field map instead of the module-wide default.
   */
  isolated: boolean;
}
/** The enclosing Form's context (a stand-in whose setters do nothing outside one). */
export declare function useFormContext(): FormContextValue;
/** Inside `Fieldset.Root`: its legend id and disabled state, for a part of your own. */
export interface FieldsetRootContextValue {
  legendId: string | undefined;
  setLegendId: (id: string | undefined) => void;
  disabled: boolean | undefined;
}
/** The enclosing Fieldset's context (a stand-in outside one). */
export declare function useFieldsetRootContext(): FieldsetRootContextValue;
//#endregion