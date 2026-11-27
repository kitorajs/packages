//#region src/core/field.d.ts
/** When a field validates: on submit (and, once a submit was attempted, on every change), on blur, or on every change. */
export type FieldValidationMode = "onSubmit" | "onBlur" | "onChange";
/** The keys of a `ValidityState` (plus `valid`), in the order Base UI lists them. */
export declare const VALIDITY_KEYS: readonly ["badInput", "customError", "patternMismatch", "rangeOverflow", "rangeUnderflow", "stepMismatch", "tooLong", "tooShort", "typeMismatch", "valid", "valueMissing"];
/** One key of `VALIDITY_KEYS`: a `ValidityState` flag or `valid`. */
export type ValidityKey = (typeof VALIDITY_KEYS)[number];
/** A field's validity: the browser's `ValidityState` flags, and `valid` as `null` until the field has been validated. */
export interface FieldValidityState {
  /** Whether the browser cannot convert the input (a half-typed number or date). */
  badInput: boolean;
  /** Whether a custom message was set (`setCustomValidity` or the `validate` function). */
  customError: boolean;
  /** Whether the value does not match `pattern`. */
  patternMismatch: boolean;
  /** Whether the value is above `max`. */
  rangeOverflow: boolean;
  /** Whether the value is below `min`. */
  rangeUnderflow: boolean;
  /** Whether the value does not fit `step`. */
  stepMismatch: boolean;
  /** Whether the value is longer than `maxLength`. */
  tooLong: boolean;
  /** Whether the value is shorter than `minLength`. */
  tooShort: boolean;
  /** Whether the value does not fit the input's `type` (an email or a URL). */
  typeMismatch: boolean;
  /** Whether a `required` field is empty. */
  valueMissing: boolean;
  /** Whether the field is valid; `null` until it has been validated. */
  valid: boolean | null;
}
/** A field that has not been validated: every flag off and `valid` unknown. */
export declare const DEFAULT_VALIDITY_STATE: Readonly<FieldValidityState>;
/** What validating a field produced. */
export interface FieldValidityData {
  /** The validity flags. */
  state: FieldValidityState;
  /** The first message, or `""`. */
  error: string;
  /** Every message the custom `validate` function returned, or the browser's one. */
  errors: string[];
  /** The value that was validated. */
  value: unknown;
  /** The value the field had when its control registered: what `dirty` compares against. */
  initialValue: unknown;
}
/** The `validate` function result: a message, several, or `null` for valid. */
export type FieldValidateResult = string | string[] | null;
/** A field's custom validation; it may be asynchronous (an async result never blocks a submit). */
export type FieldValidate = (value: unknown, formValues: Record<string, unknown>) => FieldValidateResult | Promise<FieldValidateResult>;
/** Errors a form is given from outside (a server), keyed by field name. */
export type FormErrors = Record<string, string | string[]>;
/** What a field exposes as state: the Base UI field state, `valid` being `null` until known. */
export interface FieldStateFlags {
  /** Whether the field is disabled. */
  disabled: boolean;
  /** Whether the field has been focused and left (blurred) at least once. */
  touched: boolean;
  /** Whether the value differs from the value the field had when its control registered. */
  dirty: boolean;
  /** Whether the field is valid; `null` until it has been validated. */
  valid: boolean | null;
  /** Whether the field has a value. */
  filled: boolean;
  /** Whether focus is in the field's control. */
  focused: boolean;
}
/** The state of a field with nothing known about it: what a control outside any `Field` reads. */
export declare const DEFAULT_FIELD_STATE: Readonly<FieldStateFlags>;
/** `data-valid` or `data-invalid` for a known validity, nothing while it is `null`. (The other flags are plain booleans: `data-touched`, `data-dirty`, `data-filled`, `data-focused`, `data-disabled`.) */
export declare function fieldValidityAttributes(valid: boolean | null): Record<string, string> | null;
/** Every state attribute a field's state writes, for a part that has no renderer of its own (the form kit's field shell, a native target). */
export declare function fieldStateAttributes(state: Partial<FieldStateFlags>): Record<string, string>;
/** A field is valid unless something external marks it invalid; `null` stays `null` (not validated yet). */
export declare function resolveFieldValid(invalid: boolean, state: FieldValidityState): boolean | null;
/** The validity data with the external `invalid` flag folded into `state.valid`. */
export declare function combineValidity(data: FieldValidityData, invalid: boolean): FieldValidityData;
/** True when `valueMissing` is the only constraint that fails (an empty required field). */
export declare function isOnlyValueMissing(state: FieldValidityState | undefined | null): boolean;
/**
 * Whether a change validates: always in `onChange` mode; in `onSubmit` mode once a submit was attempted (a field the
 * user is fixing after a failed submit clears its error as they type).
 */
export declare function shouldValidateOnChange(mode: FieldValidationMode, submitAttempted: boolean): boolean;
/** Something that carries native constraint validity: an `<input>` does; so does a stand-in. */
export interface NativeConstraint {
  readonly validity: Readonly<Record<Exclude<ValidityKey, "valid">, boolean>> & {
    readonly valid: boolean;
  };
  readonly validationMessage: string;
  setCustomValidity(message: string): void;
}
/** A copy of a constraint's validity flags. */
export declare function snapshotValidity(validity: NativeConstraint["validity"]): FieldValidityState;
/**
 * The validity a field reports for a native snapshot. A lone `valueMissing` (an empty required field) only counts
 * once the field was marked dirty (the user changed it, or a submit validated it), so a form does not shout at
 * fields nobody has touched.
 */
export declare function nativeValidityState(native: FieldValidityState, markedDirty: boolean): FieldValidityState;
/** What one validation pass is given. */
export interface ValidationRequest {
  control: NativeConstraint;
  /** The value being validated, passed to `validate` and stored in the result. */
  value: unknown;
  initialValue: unknown;
  /**
   * Re-check a field that is currently invalid after a change in a mode that does not validate on change (Base UI's
   * `commit(value, true)`): it clears a `required` error as soon as the user fills the field, and leaves every
   * other error for the next blur or submit.
   */
  revalidate: boolean;
  /** The field's current validity (`true`, `false`, or `null` while unknown), the external `invalid` flag included. */
  currentValid: boolean | null;
  markedDirty: boolean;
  validateOnChange: boolean;
  validate: FieldValidate;
  /** The values of every named field of the form (what `validate` is given as its second argument). */
  formValues: () => Record<string, unknown>;
  /**
   * Asks, once an asynchronous `validate` has resolved, whether a newer pass has started since. A stale result changes
   * nothing: it neither sets the control's custom validity nor produces an outcome (the pass resolves to `null`).
   */
  isStale?: () => boolean;
}
/** The messages a `validate` result stands for. */
export declare function resultMessages(result: FieldValidateResult): string[];
/** What one validation pass produced. */
export interface ValidationOutcome {
  data: FieldValidityData;
  /** True when a revalidation only found the `required` condition resolved: the field is valid whatever an external `invalid` says, until the next full pass. */
  cleared: boolean;
}
/**
 * Validate one field: the browser's constraints first, then (when they pass, or on change) the caller's `validate`
 * function. It sets the control's custom validity to the message(s) so the browser agrees with the state. Returns the
 * outcome, or `null` when the pass changes nothing (a revalidation that has nothing to say). The result is
 * synchronous unless `validate` returned a promise: a form reads it synchronously on submit, so a field whose
 * `validate` is synchronous must settle in the same call.
 */
export declare function validateField(request: ValidationRequest): ValidationOutcome | null | Promise<ValidationOutcome | null>;
/** Whether `errors` (a form's external errors) holds an entry for `name`. */
export declare function hasFormError(errors: FormErrors, name: string | undefined): boolean;
/** The ids a control is described by: the enclosing fields' messages first, then its own. `undefined` when there are none. */
export declare function describedByIds(parentIds: readonly string[], ownIds: readonly string[]): string | undefined;
/** One field as a form knows it. */
export interface FormFieldEntry {
  name: string | undefined;
  getValue(): unknown;
  /** The combined validity: `true` valid, `false` invalid, `null` not validated yet. */
  valid: boolean | null;
}
/** The named fields' values, by name. */
export declare function collectFormValues(entries: Iterable<Pick<FormFieldEntry, "name" | "getValue">>): Record<string, unknown>;
/**
 * The fields that block a submit, in registration order: every one not known to be valid. That includes a field whose
 * (asynchronous) validation is still pending (`null`): the submit waits for it, as in Base UI, and the user submits again
 * once it has settled.
 */
export declare function blockingFields<T extends Pick<FormFieldEntry, "valid">>(entries: Iterable<T>): T[];
/** The fields known to be invalid, in registration order (a pending one, `null`, is not): where focus goes when new errors arrive. */
export declare function invalidFields<T extends Pick<FormFieldEntry, "valid">>(entries: Iterable<T>): T[];
/** A form's external errors without `name`, or the same object when it held none for it. */
export declare function clearFormError(errors: FormErrors, name: string | undefined): FormErrors;
//#endregion