//#region src/core/intl.d.ts
/** How many formatters of one kind are kept before the cache starts again. */
export declare const MAX_FORMATTERS = 512;
/** A shared `Intl.DateTimeFormat` for `locale` and `options`, made once. Use it in place of `new Intl.DateTimeFormat(...)`. */
export declare function dateFormatter(locale?: string | readonly string[], options?: Intl.DateTimeFormatOptions): Intl.DateTimeFormat;
/** A shared `Intl.NumberFormat` for `locale` and `options`, made once. */
export declare function numberFormatter(locale?: string | readonly string[], options?: Intl.NumberFormatOptions): Intl.NumberFormat;
/** Shared `Intl.PluralRules` for `locale` and `options`, made once. */
export declare function pluralRules(locale?: string | readonly string[], options?: Intl.PluralRulesOptions): Intl.PluralRules;
//#endregion