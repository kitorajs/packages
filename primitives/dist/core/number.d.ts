//#region src/core/number.d.ts
/** The Intl options a number field formats with (decimal, currency, percent, unit…). */
export type NumberFormatOptions = Intl.NumberFormatOptions;
/** Characters people type for "minus": hyphen-minus, the Unicode minus sign, figure and en dashes, small and full-width hyphen-minus. */
export declare const MINUS_SIGNS: readonly string[];
/** The symbols one locale + options combination writes. */
export interface NumberSymbols {
  readonly group: string;
  readonly decimal: string;
  /** Prefix and suffix strings to strip when reading (currency, unit, percent sign, literals), longest first. */
  readonly affixes: readonly string[];
  /** The locale's digit for each of 0–9 (Latin digits for most locales). */
  readonly digits: readonly string[];
  /** True for `style: "percent"`: the shown number is the value × 100. */
  readonly percent: boolean;
}
/** A cached `Intl.NumberFormat` for one locale + options pair (a field formats on every keystroke). */
export declare function numberFormat(locale: Intl.LocalesArgument | undefined, options?: NumberFormatOptions): Intl.NumberFormat;
/** The group and decimal separators, affixes and digits for a locale + options pair (cached). */
export declare function numberSymbols(locale: Intl.LocalesArgument | undefined, options?: NumberFormatOptions): NumberSymbols;
/** Digits after the decimal point of a number, exponent notation included (1e-7 → 7). */
export declare function decimalsOf(n: number): number;
/** `n` rounded to `digits` decimals, with the binary noise removed (0.1 + 0.2 → 0.3). */
export declare function roundTo(n: number, digits: number): number;
/**
 * Reads typed text in `locale` back into a number, or null when it is empty, a
 * lone sign or not a number. Group separators are dropped wherever they are, the
 * locale's decimal separator is the only one read as decimal, any minus variant
 * works, and currency, unit and percent affixes are ignored. With
 * `style: "percent"` the result is the shown number ÷ 100 ("15 %" → 0.15). No
 * rounding and no clamping; see {@link intlNumberFormatter} for those.
 */
export declare function parseNumber(text: string, locale?: Intl.LocalesArgument, options?: NumberFormatOptions): number | null;
/** True while `text` could still become a number in `locale` (empty, "-", "12,"), so a field can refuse other keystrokes. */
export declare function isPartialNumber(text: string, locale?: Intl.LocalesArgument, options?: NumberFormatOptions): boolean;
/** The decimals the formatter shows for a value (percent adds two, since the value is a fraction). */
export declare function formatPrecision(locale?: Intl.LocalesArgument, options?: NumberFormatOptions): number;
/** `value` held inside `[min, max]` (either bound may be missing). */
export declare function clampNumber(value: number, min?: number, max?: number): number;
/** What a key does on a number spinbutton. */
export type NumberFieldKeyAction = "increment" | "decrement" | "incrementLarge" | "decrementLarge" | "toMin" | "toMax";
/**
 * The spinbutton key table (WAI-ARIA spinbutton): ↑/↓ step, Shift+↑/↓ and
 * PageUp/PageDown take the large step, Home/End go to min/max. Returns null for
 * every other key, so typing stays the input's own.
 */
export declare function numberFieldKeyAction(key: string, shift?: boolean): NumberFieldKeyAction | null;
/**
 * How a number field turns its value into text and typed text back into a
 * value. Default: {@link intlNumberFormatter} (Intl, any locale). Swap it for a
 * domain format (a "1.2k" shorthand, a duration "1h 30m", a fixed-point money
 * type) without touching the field.
 */
export interface NumberFormatter {
  /** The text the field shows for `value` once committed (and the spinbutton's `aria-valuetext`). */
  readonly format: (value: number, locale: Intl.LocalesArgument | undefined, options: NumberFormatOptions | undefined) => string;
  /** The value typed `text` stands for, or null for empty or unreadable text. Called on commit (blur, Enter). */
  readonly parse: (text: string, locale: Intl.LocalesArgument | undefined, options: NumberFormatOptions | undefined) => number | null;
  /** Whether `text` may stay in the input while typing (a lone "-" or "12," is still fine). Default: everything. */
  readonly accepts?: (text: string, locale: Intl.LocalesArgument | undefined, options: NumberFormatOptions | undefined) => boolean;
}
/**
 * The default number formatter: Intl formatting, locale-aware parsing
 * ({@link parseNumber}), rounded to the decimals the format shows, so the
 * committed value is exactly the one on screen.
 */
export declare const intlNumberFormatter: NumberFormatter;
/** A typed value through a formatter's parse, then held inside `[min, max]`; null stays null. */
export declare function commitNumber(text: string, formatter: NumberFormatter, locale: Intl.LocalesArgument | undefined, options: NumberFormatOptions | undefined, min?: number, max?: number): number | null;
/**
 * `value` rounded to the decimals the format keeps (its maximum, at least its minimum), so float noise (0.30000000000000004)
 * never reaches a value; without a format's maximum it keeps 15 significant digits, the most a double holds exactly.
 */
export declare function removeFloatingPointErrors(value: number, options?: NumberFormatOptions): number;
/**
 * The grid point at or beyond `value`: `mode` "directional" moves toward the sign of `step` (floor for a step up,
 * ceil for a step down), "nearest" rounds. The grid starts at `base`.
 */
export declare function snapToStep(value: number, base: number, step: number, mode?: "directional" | "nearest"): number;
/** What {@link toValidatedNumber} needs. */
export interface ValidateNumberOptions {
  /** The signed step just taken (amount × direction); with `snapOnStep` the result snaps to its multiples. */
  readonly step?: number;
  /** Snap to the multiples of this size instead of the amount's (a large step still lands on the step's grid); the direction is `step`'s. */
  readonly snapGrid?: number;
  readonly format?: NumberFormatOptions;
  readonly min?: number;
  readonly max?: number;
  readonly snapOnStep?: boolean;
  /** The small step is held (nearest snapping, and the grid starts at 0 rather than at `min`). */
  readonly small?: boolean;
  /** Hold the value inside `[min, max]`. Default true. */
  readonly clamp?: boolean;
}
/**
 * Base UI's value validation: clamp to `[min, max]`, snap to the step's multiples when a step was taken and
 * `snapOnStep` is on (from `min`, or from 0 without one or for the small step), then drop float noise. Null stays null.
 */
export declare function toValidatedNumber(value: number | null, { step, snapGrid, format, min, max, snapOnStep, small, clamp: shouldClamp }?: ValidateNumberOptions): number | null;
//#endregion