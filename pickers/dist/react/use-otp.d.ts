import { ChangeEvent, ClipboardEvent, FocusEvent, KeyboardEvent } from "react";
import { OTPFieldModel, OTPFieldOptions, otpAutoFocusIndex, otpGroups, otpModelOptions } from "@kitora/primitives/react";
//#region src/react/use-otp.d.ts
/** The options of a one-time-code input (`length`, `value` / `defaultValue` / `onValueChange`, `onComplete`, `charset`, `disabled`, `invalid`, `autoFocus`, `label`, `autoComplete`): the primitives' `OTPFieldOptions`, shared with ui's `OTPField` preset. */
export type UseOtpInputOptions = OTPFieldOptions;
/** One slot of a one-time-code input, as the view draws it. */
export interface OtpSlotState {
  /** The slot's position, from 0. */
  readonly index: number;
  /** The character in the slot, or "" when empty. */
  readonly char: string;
  /** Whether the slot holds a character. */
  readonly filled: boolean;
  /** The slot the next character goes into. */
  readonly caret: boolean;
}
/** What `useOtpInput` returns: the code, its slots and the prop getters for a host's own markup. */
export interface OtpInputApi {
  /** The code typed so far. */
  readonly value: string;
  /** How many characters the code has. */
  readonly length: number;
  /** Whether every slot is filled. */
  readonly complete: boolean;
  /** Every slot, in order. */
  readonly slots: readonly OtpSlotState[];
  /** Replaces the code (cut to the allowed characters and the length). */
  readonly setValue: (value: string) => void;
  /** Empties the code and focuses the first slot. */
  readonly clear: () => void;
  /** Focuses the slot at `index`, or the slot the next character goes into. */
  readonly focus: (index?: number) => void;
  /** Props for the element around the slots: group role, label and state attributes. */
  readonly getRootProps: () => {
    role: "group";
    "aria-label": string;
    "data-complete"?: "";
    "data-invalid"?: "";
    "data-disabled"?: "";
  };
  /** Props for the input of the slot at `index`: ref, value, ARIA, state attributes and the key, paste and focus handlers. */
  readonly getSlotProps: (index: number) => {
    ref: (el: HTMLInputElement | null) => void;
    id: string | undefined;
    value: string;
    inputMode: "numeric" | "text" | undefined;
    autoComplete: string | undefined;
    maxLength: number;
    disabled: boolean | undefined;
    "aria-label": string;
    "aria-invalid": boolean | undefined;
    "data-filled"?: "";
    "data-caret"?: "";
    onChange: (e: ChangeEvent<HTMLInputElement>) => void;
    onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void;
    onPaste: (e: ClipboardEvent<HTMLInputElement>) => void;
    onFocus: (e: FocusEvent<HTMLInputElement>) => void;
  };
}
/** The prop-getter shape of a one-time-code field's model; `slotRef(index)` is the stable ref that registers a slot. */
export declare function otpInputApi(model: OTPFieldModel, slotRef: (index: number) => (el: HTMLInputElement | null) => void, { label }?: {
  label?: string;
}): OtpInputApi;
/** The one-time-code input's state and prop getters (see file header). */
export declare function useOtpInput(options?: UseOtpInputOptions): OtpInputApi;
/** The api of the enclosing `OTPFieldPreview.Root` in this kit's shape (for a part that is not one of the primitives' own). */
export declare function useOtpContextApi(label?: string): OtpInputApi;
//#endregion
export { otpAutoFocusIndex, otpGroups, otpModelOptions };