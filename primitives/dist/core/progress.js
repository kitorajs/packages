import { formatNumber } from "./math.js";
//#region src/core/progress.ts
/** The status for `value` (`null` or not a finite number means indeterminate) against `max`. */
function progressStatus(value, max) {
	if (value == null || !Number.isFinite(value)) return "indeterminate";
	return value === max ? "complete" : "progressing";
}
/** Where `value` sits between `min` and `max`, in percent (not clamped, like the DOM attributes it feeds). */
function valueToPercent(value, min, max) {
	return (value - min) * 100 / (max - min);
}
/** The width of a fill in percent, or `null` when there is no finite value (indeterminate: nothing to size). */
function progressIndicatorPercent(value, min, max) {
	return value != null && Number.isFinite(value) ? valueToPercent(value, min, max) : null;
}
/**
* The value as text: `""` without a value; a percentage (`value / 100`, so 50 reads "50%") without
* `format`; otherwise `Intl.NumberFormat(locale, format)` of the value itself.
*/
function formatProgressValue(value, locale, format) {
	if (value == null) return "";
	if (!format) return formatNumber(value / 100, locale, { style: "percent" });
	return formatNumber(value, locale, format);
}
/** The default `aria-valuetext`: the formatted value (or `value%` when that is empty), `indeterminate progress` without a value. */
function progressValueText(formattedValue, value) {
	if (value == null) return "indeterminate progress";
	return formattedValue || `${value}%`;
}
//#endregion
export { formatProgressValue, progressIndicatorPercent, progressStatus, progressValueText, valueToPercent };
