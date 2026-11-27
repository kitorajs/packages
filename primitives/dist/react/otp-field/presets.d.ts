import { OtpCharset } from "../../core/otp.js";
import { OTPFieldModelParameters } from "./use-otp-field.js";
//#region src/react/otp-field/presets.d.ts
/** A Kitora one-time-code field's options (the pickers kit's `UseOtpInputOptions`). */
export interface OTPFieldOptions {
  /** Slots. Default 6. */
  readonly length?: number;
  readonly value?: string;
  readonly defaultValue?: string;
  readonly onValueChange?: (value: string) => void;
  /** Fires once when the last slot is filled. */
  readonly onComplete?: (value: string) => void;
  readonly charset?: OtpCharset;
  readonly disabled?: boolean;
  readonly invalid?: boolean;
  /** Focus the first empty slot on mount. */
  readonly autoFocus?: boolean;
  /** Group label for screen readers. Default "One-time code". */
  readonly label?: string;
  /** Autofill hint on the FIRST slot (the whole code then spreads). Default "one-time-code". */
  readonly autoComplete?: string;
}
/** Letters and digits, upper-cased (what Kitora's `alphanumeric` charset has always meant). */
export declare const upperAlphanumericOtp: (text: string) => string;
/** The model parameters for {@link OTPFieldOptions}: `numeric`, or `alphanumeric` upper-cased, and `onComplete` as the completion callback. */
export declare function otpModelOptions({ length, value, defaultValue, onValueChange, onComplete, charset, disabled, invalid, autoComplete }: OTPFieldOptions): OTPFieldModelParameters;
/** The slot that takes the focus on mount when `autoFocus` is set: the first empty one (-1 without `autoFocus`). */
export declare function otpAutoFocusIndex(options: Pick<OTPFieldOptions, "autoFocus" | "value" | "defaultValue" | "length" | "charset">): number;
/** The slot indexes of each group between separators: `groupSize` slots per group (default half of an even `length` above 4, else one group; `null` for one group). */
export declare function otpGroups(length: number, groupSize: number | null | undefined): number[][];
//#endregion