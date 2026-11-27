import { PluralCategory, PluralForms } from "../core/messages.js";
//#region src/fields/i18n.d.ts
/**
 * Pick the right plural form for `count` in `locale` (CLDR rules via
 * Intl.PluralRules). `forms` must at least provide `other`; `{n}` in the chosen
 * form is replaced with the count. An unknown locale falls back to `other`.
 *
 *   plural(1, { one: "{n} error", other: "{n} errors" })  // "1 error"
 *   plural(3, { one: "{n} error", other: "{n} errors" })  // "3 errors"
 */
export declare function plural(count: number, forms: PluralForms, locale?: string): string;
//#endregion