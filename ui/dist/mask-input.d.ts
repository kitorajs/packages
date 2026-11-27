import { InputProps } from "./input.js";
import { MaskShowMode } from "@kitora/primitives/react";
import { Mask, MaskTokens } from "@kitora/primitives/core";
//#region src/mask-input.d.ts
/**
 * `MaskInput`: ui's `Input` formatting as the person types, on the primitives' `useMask` (`core/mask.ts`). It takes every
 * `Input` prop (size, read-only, the `input` design-language slot, Field wiring: inside a `Field` the label names it, the
 * description and error describe it and an invalid Field marks it), plus the mask's own:
 *
 * - `mask`: a string in the token alphabet (`9` digit, `a` letter, `A` letter upper-cased, `*` letter or digit, `#` digit
 *   or sign; `\` escapes, `?` starts the optional tail), an array of literals and `RegExp` slots, or a function of the raw
 *   value (to switch masks by value). `tokens` adds custom tokens, `transform` rewrites every typed character.
 * - `value` / `defaultValue` / `onValueChange(raw, display)`: the value is the raw string, only what was typed into the
 *   slots. `showMask` (`never` by default) shows the whole pattern always or on focus, with `placeholderChar`.
 * - `name` posts the raw value through a hidden input (`submit="raw"`, the default); `submit="display"` posts the
 *   formatted string from the visible input instead.
 *
 * The placeholder shows the pattern (`(___) ___-____`) unless one is given. A value that is started but not complete is
 * invalid (a custom validity message, so a form or a Field refuses it) and, once the input has lost focus, `aria-invalid`;
 * a `required` empty value is the browser's own `valueMissing`. The mask must never be the only description of the
 * format: pair it with a label or a description that says what to type. A mask whose slots are all digits renders
 * `dir="ltr"` (the field mirrors in a right-to-left page, the digits do not) and asks for the numeric keyboard.
 */
export interface MaskInputProps extends Omit<InputProps, "value" | "defaultValue" | "type"> {
  /** The mask (see above). */
  mask: Mask;
  /** Custom tokens, merged over the built-in alphabet. */
  tokens?: MaskTokens;
  /** Rewrites every typed character before its slot tests it. */
  transform?: (char: string) => string;
  /** The raw value (controlled). */
  value?: string;
  /** The starting raw value (uncontrolled). */
  defaultValue?: string;
  /** Called on every change with the raw value and the formatted string. */
  onValueChange?: (raw: string, display: string) => void;
  /** When the whole pattern shows in the input. @default "never" */
  showMask?: MaskShowMode;
  /** The character an empty slot shows while the pattern is shown (and in the default placeholder). @default "_" */
  placeholderChar?: string;
  /** What `name` posts: the raw value through a hidden input, or the formatted string. @default "raw" */
  submit?: "raw" | "display";
  /** The validity message of a value that is started but not complete. @default "Enter the complete value." */
  incompleteMessage?: string;
  /** The input type: a mask formats text, so `text`, `tel`, `search`, `url` or `email`. @default "text" */
  type?: "text" | "tel" | "search" | "url" | "email";
}
/** A text field that formats what is typed to a pattern (a phone number, a card, a date), keeps the raw value apart from the shown one, and reports an incomplete value as invalid. */
declare function MaskInput({ mask, tokens, transform, value, defaultValue, onValueChange, showMask, placeholderChar, submit, incompleteMessage, name, form, disabled, placeholder, dir, type, size, ref, "aria-invalid": ariaInvalid, ...props }: MaskInputProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { MaskInput };