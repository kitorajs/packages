import { MINUS_SIGNS, NumberFieldKeyAction, NumberFormatOptions, NumberSymbols, clampNumber as clampNumber$1, decimalsOf, formatNumber, formatPrecision, isPartialNumber, numberFieldKeyAction, numberFormat, numberSymbols, parseNumber, roundTo } from "@kitora/primitives/core";
//#region src/core/number.d.ts
/** Bounds and step for {@link stepNumber}. */
export interface NumberStepOptions {
  /** The grid's spacing. Must be > 0. */
  readonly step: number;
  /** How far one press moves; default `step`. A large step (PageUp) passes e.g. `step × 10`. */
  readonly amount?: number;
  readonly min?: number;
  readonly max?: number;
}
/**
 * The value one step up (`direction` 1) or down (-1), on the grid that starts at `min` (or 0): a value off the grid snaps to the next grid
 * point in that direction. From empty (null), up starts at `min` and down at `max` (else 0). Clamped, without float drift. It is the primitives'
 * `toValidatedNumber` (clamp, snap, float noise: the one stepping algorithm `useNumberField` runs) as a function of its own, kept for hosts.
 */
export declare function stepNumber(value: number | null, direction: 1 | -1, { step, amount, min, max }: NumberStepOptions): number;
//#endregion
export { MINUS_SIGNS, type NumberFieldKeyAction, type NumberFormatOptions, type NumberSymbols, clampNumber$1 as clampNumber, decimalsOf, formatNumber, formatPrecision, isPartialNumber, numberFieldKeyAction, numberFormat, numberSymbols, parseNumber, roundTo };