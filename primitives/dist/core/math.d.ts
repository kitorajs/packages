//#region src/core/math.d.ts
/** `value` limited to `[min, max]`. */
export declare function clamp(value: number, min: number, max: number): number;
/** `value` formatted for `locale` with `Intl.NumberFormat` options. The one number formatter (formatters are cached by locale and options). */
export declare function formatNumber(value: number, locale?: Intl.LocalesArgument, options?: Intl.NumberFormatOptions): string;
//#endregion