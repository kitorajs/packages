import { TextInputProps } from "./fields.js";
//#region src/fields/codec.d.ts
/** A format / parse pair that maps a canonical stored value to the text the user sees and back. */
export interface Codec<C> {
  /** canonical value → display string */
  format: (value: C | undefined) => string;
  /** display string → canonical value */
  parse: (input: string) => C;
}
/**
 * The visible input shows the FORMATTED text and carries no `name`; the
 * canonical value posts through a hidden input, so a native submit
 * sends `5551234567`, not `(555) 123-4567`.
 */
export interface CodecFieldProps<C> extends TextInputProps {
  /** How the stored value is shown in the input and read back from what the user types. */
  codec: Codec<C>;
  inputMode?: "text" | "numeric" | "decimal" | "tel";
}
/** A text input that shows a formatted string while the store holds the canonical value, through a `codec` (masks, currency, normalization). */
export declare function CodecField<C = string>({ name, codec, inputMode, ref, inputProps, ...rest }: CodecFieldProps<C>): import("react/jsx-runtime").JSX.Element;
/** Canonical = digits-only string; display = grouped US phone "(123) 456-7890". */
export declare const usPhoneCodec: Codec<string>;
/** Canonical = number (or NaN when empty); display = thousands-grouped string. */
export declare const integerCodec: Codec<number>;
/** Canonical = USD cents (integer); display = "$1,234.56". */
export declare const usdCentsCodec: Codec<number>;
/** Canonical = uppercased, trimmed string (SKUs, codes). */
export declare const upperCodec: Codec<string>;
/** Build a string codec from any string→string normalizer. */
export declare function normalizeCodec(normalize: (s: string) => string): Codec<string>;
//#endregion