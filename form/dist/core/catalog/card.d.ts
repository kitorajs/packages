//#region src/core/catalog/card.d.ts
/** Brands the number field recognises. `unknown` groups as 4-4-4-4. */
export declare const CARD_BRANDS: readonly ["visa", "mastercard", "amex", "discover", "diners", "jcb", "unionpay", "unknown"];
/** A card brand the number field recognises, or `unknown` (see {@link CARD_BRANDS}). */
export type CardBrand = (typeof CARD_BRANDS)[number];
/** Digits only — the canonical card number. */
export declare const cardDigits: (raw: unknown) => string;
/** The brand the leading digits indicate (`unknown` when none matches yet). */
export declare function detectCardBrand(raw: unknown): CardBrand;
/** Display form: digits grouped per brand (`3782 822463 10005`), capped at the brand's length. */
export declare function formatCardNumber(raw: unknown): string;
/**
 * The number's input mask for `useMask` (`@kitora/primitives`), chosen by the leading digits: the brand's
 * groups (Amex 4-6-5), one `9` per digit and a space between groups. It lays digits out exactly as
 * {@link formatCardNumber} does, so the codec stays the one source of the grouping; the mask adds the caret.
 */
export declare function cardNumberMask(raw: string): string;
/** The expiry's input mask (`MM/YY`); the field writes it eagerly, so `7` shows `07/` once the codec pads the month. */
export declare const CARD_EXPIRY_MASK = "99/99";
/** The security code's input mask: three digits and an optional fourth (Amex). */
export declare const CARD_CVC_MASK = "999?9";
/** Luhn (mod 10) check over the digits; numbers shorter than {@link MIN_PAN_LENGTH} fail. */
export declare function luhnValid(raw: unknown): boolean;
/** A card expiry as numbers (`year` is four digits). */
export interface CardExpiry {
  month: number;
  year: number;
}
/** `"MM/YY"` (or `"MM/YYYY"`, or a `{ month, year }`) → numbers; `null` when malformed or month out of range. */
export declare function parseExpiry(value: unknown): CardExpiry | null;
/** A card is valid through the LAST day of its expiry month; expired from the first day of the next. */
export declare function isExpired(exp: CardExpiry, now?: Date): boolean;
/** A display ⇄ canonical text codec (same shape as the model registry's `CodecDef` and the fields' `Codec<string>`). */
export interface TextCodec {
  format: (canonical: unknown) => string;
  parse: (display: string) => string;
}
/** Card number: shown grouped, stored as digits capped at the brand's length. */
export declare const cardNumberCodec: TextCodec;
/**
 * Card expiry typed as digits: `"7"` → `"07"` (a month above 1 cannot take a
 * second digit), `"0729"` → `"07/29"`. Canonical and display are both `MM/YY`.
 */
export declare const cardExpiryCodec: TextCodec;
//#endregion