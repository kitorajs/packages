//#region src/core/progress.d.ts
/** A bar with no value is `indeterminate`, one at its maximum is `complete`, anything else `progressing`. */
export type ProgressStatus = "indeterminate" | "progressing" | "complete";
/** The status for `value` (`null` or not a finite number means indeterminate) against `max`. */
export declare function progressStatus(value: number | null | undefined, max: number): ProgressStatus;
/** Where `value` sits between `min` and `max`, in percent (not clamped, like the DOM attributes it feeds). */
export declare function valueToPercent(value: number, min: number, max: number): number;
/** The width of a fill in percent, or `null` when there is no finite value (indeterminate: nothing to size). */
export declare function progressIndicatorPercent(value: number | null | undefined, min: number, max: number): number | null;
/**
 * The value as text: `""` without a value; a percentage (`value / 100`, so 50 reads "50%") without
 * `format`; otherwise `Intl.NumberFormat(locale, format)` of the value itself.
 */
export declare function formatProgressValue(value: number | null | undefined, locale: Intl.LocalesArgument, format: Intl.NumberFormatOptions | undefined): string;
/** The default `aria-valuetext`: the formatted value (or `value%` when that is empty), `indeterminate progress` without a value. */
export declare function progressValueText(formattedValue: string | null, value: number | null | undefined): string;
//#endregion