//#region src/fields/autocomplete.d.ts
/** The WHATWG autofill field names (canonical list for docs and pickers). */
export declare const AUTOCOMPLETE_TOKENS: readonly ["off", "on", "name", "honorific-prefix", "given-name", "additional-name", "family-name", "honorific-suffix", "nickname", "email", "username", "new-password", "current-password", "one-time-code", "organization-title", "organization", "street-address", "address-line1", "address-line2", "address-line3", "address-level4", "address-level3", "address-level2", "address-level1", "country", "country-name", "postal-code", "cc-name", "cc-given-name", "cc-additional-name", "cc-family-name", "cc-number", "cc-exp", "cc-exp-month", "cc-exp-year", "cc-csc", "cc-type", "transaction-currency", "transaction-amount", "language", "bday", "bday-day", "bday-month", "bday-year", "sex", "url", "photo", "tel", "tel-country-code", "tel-national", "tel-area-code", "tel-local", "tel-extension", "impp"];
/** One WHATWG autofill field name from `AUTOCOMPLETE_TOKENS`. */
export type AutoCompleteToken = (typeof AUTOCOMPLETE_TOKENS)[number];
/** A token, or a token list such as `"shipping postal-code"` (the `string & {}` keeps editor suggestions for the tokens). */
export type AutoComplete = AutoCompleteToken | (string & {});
/** Address-group hint prefixes an address composite may carry (`section` prop). */
export declare const ADDRESS_SECTIONS: readonly ["shipping", "billing"];
/** An address-group prefix from `ADDRESS_SECTIONS`: `"shipping"` or `"billing"`. */
export type AddressSection = (typeof ADDRESS_SECTIONS)[number];
/** The default token for a plain text input of HTML `type` (email → `email`, tel → `tel`, url → `url`); none for others. */
export declare function defaultAutoComplete(type: string): AutoCompleteToken | undefined;
/** Prefix a token with an address section (`"shipping postal-code"`); unchanged without one. */
export declare function inSection(token: AutoCompleteToken, section: string | undefined): AutoComplete;
//#endregion