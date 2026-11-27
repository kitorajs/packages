import { MINUS_SIGNS, clampNumber, clampNumber as clampNumber$1, decimalsOf, formatNumber, formatPrecision, isPartialNumber, numberFieldKeyAction, numberFormat, numberSymbols, parseNumber, roundTo, toValidatedNumber } from "@kitora/primitives/core";
//#region src/core/number.ts
/**
* The value one step up (`direction` 1) or down (-1), on the grid that starts at `min` (or 0): a value off the grid snaps to the next grid
* point in that direction. From empty (null), up starts at `min` and down at `max` (else 0). Clamped, without float drift. It is the primitives'
* `toValidatedNumber` (clamp, snap, float noise: the one stepping algorithm `useNumberField` runs) as a function of its own, kept for hosts.
*/
function stepNumber(value, direction, { step, amount = step, min, max }) {
	if (!(step > 0)) throw new RangeError(`stepNumber: step must be > 0, got ${step}`);
	if (value === null) return clampNumber(direction === 1 ? min ?? 0 : max ?? 0, min, max);
	return toValidatedNumber(value + direction * amount, {
		step: direction * step,
		min,
		max,
		snapOnStep: true
	}) ?? value;
}
//#endregion
export { MINUS_SIGNS, clampNumber$1 as clampNumber, decimalsOf, formatNumber, formatPrecision, isPartialNumber, numberFieldKeyAction, numberFormat, numberSymbols, parseNumber, roundTo, stepNumber };
