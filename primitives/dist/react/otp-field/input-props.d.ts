import { OTPFieldModel } from "./use-otp-field.js";
import * as React from "react";
//#region src/react/otp-field/input-props.d.ts
/**
 * The props of one slot's `<input>` (Base UI 1.4.1's `OTPFieldPreview.Input`) as a plain function of the model and the slot's
 * place, so the part and a kit's headless hook (`useOtpInput`) read the same behaviour: the value, the `type`, `inputMode`,
 * `autoComplete`, `maxLength`, the roving `tabIndex`, `aria-invalid`, and the change, key, paste, focus, blur and mouse handlers.
 * `ariaLabel` and `ariaLabelledBy` are the names the slot should carry: the first slot of a labelled field defers to the label.
 */
export declare function getOTPFieldInputProps(model: OTPFieldModel, index: number, names?: {
  ariaLabel?: string | undefined;
  ariaLabelledBy?: string | undefined;
}): {
  id: string | undefined;
  value: string;
  type: string;
  inputMode: "none" | "numeric" | "search" | "text" | "tel" | "url" | "email" | "decimal" | undefined;
  autoComplete: string;
  autoCorrect: string;
  spellCheck: boolean;
  enterKeyHint: string;
  maxLength: number;
  tabIndex: number;
  disabled: boolean;
  form: string | undefined;
  pattern: string | undefined;
  readOnly: boolean;
  required: boolean;
  "aria-labelledby": string | undefined;
  "aria-invalid": true | undefined;
  "aria-label": string | undefined;
  onMouseDown(event: React.MouseEvent<HTMLInputElement>): void;
  onFocus(event: React.FocusEvent<HTMLInputElement>): void;
  onBlur(event: React.FocusEvent<HTMLInputElement>): void;
  onChange(event: React.ChangeEvent<HTMLInputElement>): void;
  onKeyDown(event: React.KeyboardEvent<HTMLInputElement>): void;
  onPaste(event: React.ClipboardEvent<HTMLInputElement>): void;
};
//#endregion