import { OTPValidationType } from "../../core/otp.js";
import { PartProps } from "../componentProps.js";
import { OTPFieldChangeEventDetails, OTPFieldChangeReason, OTPFieldCompleteEventDetails, OTPFieldCompleteReason, OTPFieldInvalidEventDetails, OTPFieldInvalidReason, OTPFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/otp-field/root.d.ts
export interface OTPFieldRootProps extends Omit<PartProps<"div", OTPFieldRootState>, "onChange" | "defaultValue" | "value"> {
  /** The id of the first input (the one a `<label>` points at); the others are `<id>-2`, `<id>-3`... */
  id?: string | undefined;
  /** The `autocomplete` of the first input: the autofill target of an SMS or mail code. @default "one-time-code" */
  autoComplete?: string | undefined;
  /** Identifies the form that owns the field, for a field rendered outside it. */
  form?: string | undefined;
  /** The number of slots (and so of `OTPFieldPreview.Input` parts). */
  length: number;
  /** Submit the enclosing form when the last slot is filled. @default false */
  autoSubmit?: boolean | undefined;
  /** Hide the typed characters (`type="password"` slots). @default false */
  mask?: boolean | undefined;
  /** The soft keyboard hint; defaults from `validationType`. */
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"] | undefined;
  /** What a slot accepts: digits, letters, both, or anything `sanitizeValue` lets through. @default "numeric" */
  validationType?: OTPValidationType | undefined;
  /** Cleans typed or pasted text when `validationType` is `none`. */
  sanitizeValue?: ((value: string) => string) | undefined;
  /** Whether every slot must be filled before the form submits. */
  required?: boolean | undefined;
  /** Whether the field ignores user interaction. */
  disabled?: boolean | undefined;
  /** Whether the user cannot change the code; the slots stay focusable. */
  readOnly?: boolean | undefined;
  /** Identifies the field when a form is submitted. */
  name?: string | undefined;
  /** The code (controlled); pair with `onValueChange`. */
  value?: string | undefined;
  /** The code at first (uncontrolled). */
  defaultValue?: string | undefined;
  /** Marks every slot `aria-invalid` (a `Field.Root` does so through its own validity). */
  invalid?: boolean | undefined;
  /** Called when the code changes. */
  onValueChange?: ((value: string, details: OTPFieldChangeEventDetails) => void) | undefined;
  /** Called when typed or pasted text had characters the `validationType` refused. */
  onValueInvalid?: ((value: string, details: OTPFieldInvalidEventDetails) => void) | undefined;
  /** Called once when the code fills every slot. */
  onValueComplete?: ((value: string, details: OTPFieldCompleteEventDetails) => void) | undefined;
}
/**
 * Groups all OTP field parts and manages their state. Renders a `<div role="group">`, and a hidden `<input>` beside it when the
 * field has a `name` (it submits with a form) or sits in a `Field.Root` (it carries the native validity: `pattern`, `required`).
 */
export declare function OTPFieldRoot(componentProps: OTPFieldRootProps): React.ReactElement;
export declare namespace OTPFieldRoot {
  var displayName: string;
}
export declare namespace OTPFieldRoot {
  type State = OTPFieldRootState;
  type Props = OTPFieldRootProps;
  type ValidationType = OTPValidationType;
  type ChangeEventReason = OTPFieldChangeReason;
  type ChangeEventDetails = OTPFieldChangeEventDetails;
  type InvalidEventReason = OTPFieldInvalidReason;
  type InvalidEventDetails = OTPFieldInvalidEventDetails;
  type CompleteEventReason = OTPFieldCompleteReason;
  type CompleteEventDetails = OTPFieldCompleteEventDetails;
}
//#endregion