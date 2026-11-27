import { Mask, MaskTokens } from "../core/mask.js";
import * as React from "react";
//#region src/react/use-mask.d.ts
/** When the placeholder pattern (`(___) ___-____`) is shown in the input. */
export type MaskShowMode = "always" | "focus" | "never";
/** What {@link useMask} takes. */
export interface UseMaskParameters {
  /** The mask: a string in the token alphabet, an array of literals and `RegExp` slots, or a function of the raw value. */
  mask: Mask;
  /** Custom tokens, merged over the built-in alphabet (`9`, `a`, `A`, `*`, `#`). */
  tokens?: MaskTokens;
  /** Rewrites every typed character before its slot tests it. */
  transform?: (char: string) => string;
  /** The raw value (controlled). */
  value?: string;
  /** The starting raw value (uncontrolled). @default "" */
  defaultValue?: string;
  /** Called on every change with the raw value and the display string. */
  onValueChange?: (raw: string, display: string) => void;
  /** The character an empty slot shows while the pattern is shown. @default "_" */
  placeholderChar?: string;
  /** Show the whole pattern always, only while the input has focus, or never (literals then appear as slots fill). @default "never" */
  showMask?: MaskShowMode;
  /** Write the literals after a filled slot at once, up to the next required slot (`07/` after a month). @default false */
  eager?: boolean;
}
/** The props `useMask` hands to the `<input>`. */
export interface MaskInputProps {
  /** The formatted string to show. */
  value: string;
  /** Masks a typed or deleted edit and keeps the caret after the same token character. */
  onChange: (event: React.ChangeEvent<HTMLInputElement>) => void;
  /** Handles Backspace and Delete over literals. */
  onKeyDown: (event: React.KeyboardEvent<HTMLInputElement>) => void;
  /** Fills the slots in order from pasted text, formatted or raw. */
  onPaste: (event: React.ClipboardEvent<HTMLInputElement>) => void;
  /** Remembers the selection, so the next edit knows what it replaces. */
  onSelect: (event: React.SyntheticEvent<HTMLInputElement>) => void;
  /** Tracks focus for `showMask: "focus"`, and puts the caret at the first empty slot while the pattern is shown. */
  onFocus: (event: React.FocusEvent<HTMLInputElement>) => void;
  /** Tracks focus for `showMask: "focus"`. */
  onBlur: (event: React.FocusEvent<HTMLInputElement>) => void;
  /** Leaves an IME composition alone until it ends. */
  onCompositionStart: (event: React.CompositionEvent<HTMLInputElement>) => void;
  /** Formats the composed text once the IME composition ends. */
  onCompositionEnd: (event: React.CompositionEvent<HTMLInputElement>) => void;
  /** `"numeric"` when every slot takes only digits (the numeric keyboard on touch). */
  inputMode: "numeric" | "text";
  /** Attach to the `<input>`, so the caret can be placed after an edit. */
  ref: React.RefCallback<HTMLInputElement>;
}
/** What {@link useMask} returns. */
export interface UseMaskReturn {
  /** Spread on the `<input>`. */
  inputProps: MaskInputProps;
  /** The raw value: only the characters in the slots. */
  raw: string;
  /** The formatted string the input shows. */
  display: string;
  /** Every required slot is filled. */
  complete: boolean;
  /** Sets the raw value from code (it is masked and reported like an edit). */
  setRaw: (raw: string) => void;
}
/** Formats an input with a mask, keeping the caret, controlled or not. */
export declare function useMask(parameters: UseMaskParameters): UseMaskReturn;
//#endregion