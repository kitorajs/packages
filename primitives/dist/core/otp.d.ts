//#region src/core/otp.d.ts
/** What a slot accepts: digits, letters, letters and digits, or anything a `sanitizeValue` lets through (`none`). */
export type OTPValidationType = "numeric" | "alpha" | "alphanumeric" | "none";
/** The slot rules of one validation type: the pattern a slot and the whole code must match, the soft-keyboard hint and what to strip. */
export interface OTPValidationConfig {
  readonly slotPattern: string;
  readonly rootPattern: (length: number) => string;
  readonly strip: RegExp;
  readonly inputMode: "numeric" | "text";
}
/** The rules of a validation type, or `null` for `none` (the host's `sanitizeValue` decides). */
export declare function otpValidationConfig(type: OTPValidationType): OTPValidationConfig | null;
/** The text without any whitespace (people paste codes written "123 456"). */
export declare function stripOtpWhitespace(value: string | null | undefined): string;
/**
 * User-entered code text as a value: whitespace gone, the validation type's strip (or the host's `sanitizeValue` for
 * `none`) applied, then cut to `length` characters (by code point, so a multi-byte character never splits across slots).
 */
export declare function normalizeOtpValue(value: string | null | undefined, length: number, type?: OTPValidationType, sanitizeValue?: (value: string) => string): string;
/** Characters written from slot `index` onward over the current value, kept contiguous and at most `length` long. */
export declare function replaceOtpValue(current: string, index: number, text: string, length: number, type?: OTPValidationType, sanitizeValue?: (value: string) => string): string;
/** The value without the character in slot `index` (unchanged when there is none there). */
export declare function removeOtpCharacter(current: string, index: number): string;
/** Whether every slot is filled. */
export declare function otpComplete(value: string, length: number): boolean;
/** The slot a caret rests on: the one the next character goes into (the last once the code is full). */
export declare function otpActiveIndex(value: string, length: number): number;
/** Which characters a slot accepts in the pickers API. */
export type OtpCharset = "numeric" | "alphanumeric";
/** The characters each charset accepts, one character per match. */
export declare const OTP_PATTERNS: { readonly [C in OtpCharset]: RegExp; };
/** Keeps only accepted characters (upper-cased for alphanumeric), at most `length`. */
export declare function sanitizeOtp(input: string, length: number, charset?: OtpCharset): string;
/** The result of an edit (`insertOtp`, `backspaceOtp`): the new value and the slot to focus. */
export interface OtpEdit {
  /** The new value, never longer than `length`, never with holes. */
  readonly value: string;
  /** The slot that should hold focus next. */
  readonly focus: number;
}
/**
 * Text arriving at slot `index` (one typed key, an autofill, or a paste): it
 * fills from that slot onward, overwriting, and focus moves past the last
 * character written. A value never has holes, so writing past the end appends.
 */
export declare function insertOtp(value: string, index: number, text: string, length: number, charset?: OtpCharset): OtpEdit;
/** Backspace at slot `index`: clears that slot when filled, else the one before it. */
export declare function backspaceOtp(value: string, index: number): OtpEdit;
//#endregion