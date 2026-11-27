import { OTPValidationType } from "../../core/otp.js";
import { ItemRegistry } from "../useItemRegistry.js";
import { OTPFieldChangeEventDetails, OTPFieldCompleteEventDetails, OTPFieldInvalidEventDetails, OTPFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/otp-field/use-otp-field.d.ts
/** What `useOTPFieldModel` takes: the root's props (length, value, validation, form wiring). */
export interface OTPFieldModelParameters {
  id?: string | undefined;
  "aria-describedby"?: string | undefined;
  "aria-labelledby"?: string | undefined;
  autoComplete?: string | undefined;
  defaultValue?: string | undefined;
  value?: string | undefined;
  onValueChange?: ((value: string, details: OTPFieldChangeEventDetails) => void) | undefined;
  onValueComplete?: ((value: string, details: OTPFieldCompleteEventDetails) => void) | undefined;
  onValueInvalid?: ((value: string, details: OTPFieldInvalidEventDetails) => void) | undefined;
  form?: string | undefined;
  length: number;
  autoSubmit?: boolean | undefined;
  mask?: boolean | undefined;
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"] | undefined;
  validationType?: OTPValidationType | undefined;
  sanitizeValue?: ((value: string) => string) | undefined;
  disabled?: boolean | undefined;
  readOnly?: boolean | undefined;
  required?: boolean | undefined;
  name?: string | undefined;
  /** Marks every slot `aria-invalid` (a `Field.Root` does so through its own validity). */
  invalid?: boolean | undefined;
}
/** The OTP field's model, shared by its parts: the value, the state, and the handlers the slots use. */
export interface OTPFieldModel {
  readonly id: string | null | undefined;
  readonly name: string | undefined;
  readonly form: string | undefined;
  readonly length: number;
  readonly value: string;
  readonly state: OTPFieldRootState;
  readonly disabled: boolean;
  readonly readOnly: boolean;
  readonly required: boolean;
  readonly mask: boolean;
  readonly invalid: boolean;
  readonly autoComplete: string;
  readonly inputMode: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  readonly pattern: string | undefined;
  readonly hiddenInputPattern: string | undefined;
  readonly validationType: OTPValidationType;
  readonly sanitizeValue: ((value: string) => string) | undefined;
  readonly activeIndex: number;
  readonly focused: boolean;
  readonly hasValidLength: boolean;
  readonly rootRef: React.RefObject<HTMLDivElement | null>;
  readonly registry: ItemRegistry<HTMLInputElement>;
  readonly ariaLabelledBy: string | undefined;
  readonly ariaDescribedBy: string | undefined;
  readonly inputAriaLabelledBy: string | undefined;
  readonly focusInput: (index: number) => void;
  readonly queueFocusInput: (index: number, value: string) => void;
  readonly getInputId: (index: number) => string | undefined;
  readonly setValue: (next: string, details: OTPFieldChangeEventDetails) => string | null;
  readonly reportValueInvalid: (value: string, details: OTPFieldInvalidEventDetails) => void;
  readonly handleInputFocus: (index: number, event: React.FocusEvent<HTMLInputElement>) => void;
  readonly handleInputBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  /** The hidden input's handlers: focus goes to the first slot; a change (autofill, a form library) writes the code. */
  readonly hiddenInputChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
}
/** See the file comment. */
export declare function useOTPFieldModel(params: OTPFieldModelParameters): OTPFieldModel;
//#endregion