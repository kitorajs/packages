//#region src/core/card.d.ts
/** The card brands the field detects; `"unknown"` until the leading digits match one. */
export declare const CARD_BRANDS: readonly ["visa", "mastercard", "amex", "discover", "unknown"];
/** One of {@link CARD_BRANDS}. */
export type CardBrand = (typeof CARD_BRANDS)[number];
/** What the kit keeps after tokenising: enough to show "Visa •••• 4242", never the number. */
export interface CardSummary {
  readonly brand: CardBrand;
  readonly last4: string;
  readonly expMonth: number;
  readonly expYear: number;
}
/** Only the digits of a typed value. */
export declare function digitsOnly(value: string): string;
/** The card brand from a number's leading digits, or `"unknown"`. */
export declare function detectCardBrand(digits: string): CardBrand;
/** The display name of a brand ("Visa", "American Express"); `"Card"` for an unknown one. */
export declare function cardBrandLabel(brand: CardBrand): string;
/** The longest number the brand allows, for the input's cap. */
export declare function maxCardLength(brand: CardBrand): number;
/** How many digits the brand's security code has (4 for Amex, else 3). */
export declare function cvcLength(brand: CardBrand): number;
/**
 * The number's input mask for `useMask` (`@kitora/primitives`), chosen by the leading digits: the brand's groups
 * up to its longest number (the rest in one last group), one `9` per digit, a space between groups, and `?` after
 * its shortest number so a 16-digit Visa is complete. It lays digits out exactly as {@link formatCardNumber} does.
 */
export declare function cardNumberMask(raw: string): string;
/** The expiry's input mask, laid out as {@link formatExpiry} writes it (`MM / YY`). */
export declare const CARD_EXPIRY_MASK = "99 / 99";
/** The security code's input mask for a brand: one `9` per digit it takes. */
export declare function cardCvcMask(brand: CardBrand): string;
/** Group digits for display ("4242 4242 4242 4242", "3782 822463 10005"), capped to the brand's maximum. */
export declare function formatCardNumber(value: string): string;
/** The Luhn (mod 10) checksum every card number carries. */
export declare function luhnValid(digits: string): boolean;
/** Error codes, so the ui maps them to its own words (and a host to its locale). */
export declare const CARD_ERRORS: readonly ["number-incomplete", "number-invalid", "expiry-incomplete", "expiry-invalid", "expiry-past", "cvc-incomplete", "name-missing"];
/** One of {@link CARD_ERRORS}: why a card field is not valid. */
export type CardError = (typeof CARD_ERRORS)[number];
/** Check a card number's length for its brand and its Luhn checksum; null when valid. */
export declare function validateCardNumber(value: string): CardError | null;
/** Format typed expiry as "MM / YY" (a leading 2–9 becomes 0M). */
export declare function formatExpiry(value: string): string;
/** Parse "MM / YY" into a month and a four-digit year, or null when incomplete. */
export declare function parseExpiry(value: string): {
  readonly month: number;
  readonly year: number;
} | null;
/** Expiry validity against `now`: a card is good through the last day of its month. */
export declare function validateExpiry(value: string, now: Date): CardError | null;
/** Check that a security code has the brand's digit count; null when valid. */
export declare function validateCvc(value: string, brand: CardBrand): CardError | null;
/** The masked display form: "•••• 4242". */
export declare function maskedCard(summary: Pick<CardSummary, "last4">): string;
//#endregion