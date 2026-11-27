//#region src/core/format.d.ts
/** CLDR plural categories (`Intl.PluralRules#select` results). */
export declare const PLURAL_CATEGORIES: readonly ["zero", "one", "two", "few", "many", "other"];
/** One CLDR plural category: `zero`, `one`, `two`, `few`, `many` or `other`. */
export type PluralCategory = (typeof PLURAL_CATEGORIES)[number];
/** A plural message: one template per category the locale uses; `other` is required, it is the fallback. */
export type PluralForms = { readonly [K in PluralCategory]?: string; } & {
  readonly other: string;
};
/** One catalog entry: a plain template or plural forms. `{name}` is replaced by the `name` param. */
export type MessageTemplate = string | PluralForms;
/** Values substituted into `{name}` placeholders. `n` also selects the plural form. */
export type MessageParams = {
  readonly [name: string]: string | number;
};
/** The param that selects a plural form. */
export declare const PLURAL_PARAM = "n";
/** Picks a plural category for a number; `Intl.PluralRules` in practice, swappable in tests. */
export type PluralSelector = (n: number) => PluralCategory;
/** Whether `value` is valid plural forms: an object with a string `other` and only CLDR category keys with string values. */
export declare function isPluralForms(value: unknown): value is PluralForms;
/** Whether `value` is a catalog entry: a plain string or valid plural forms. */
export declare function isMessageTemplate(value: unknown): value is MessageTemplate;
/** Fill `{name}` placeholders. Unknown names stay as written, so a typo is visible instead of silently blank. */
export declare function interpolate(template: string, params?: MessageParams): string;
/**
 * The plural selector for a locale. An unknown or malformed locale tag falls back to a selector
 * that always answers `other`, so a bad tag degrades to the `other` form instead of throwing.
 */
export declare function pluralSelector(locale: string): PluralSelector;
/** Render one template: pick the plural form by `params.n` (via `select`), then fill the placeholders. */
export declare function renderTemplate(template: MessageTemplate, params?: MessageParams, select?: PluralSelector): string;
/** One-off rendering in a locale (builds plural rules each call; a translator caches them). */
export declare function formatMessage(template: MessageTemplate, params?: MessageParams, locale?: string): string;
//#endregion