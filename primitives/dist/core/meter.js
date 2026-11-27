import { formatProgressValue, valueToPercent } from "./progress.js";
//#region src/core/meter.ts
/** The three regions of a meter's range, best first (HTML calls the last one "even less good"). */
const METER_ZONES = [
	"optimum",
	"suboptimal",
	"critical"
];
/** The default `max` (see {@link MeterRange.max}). */
const DEFAULT_METER_MAX = 100;
const finite = (n, fallback) => n !== void 0 && Number.isFinite(n) ? n : fallback;
const clampTo = (n, lo, hi) => Math.min(hi, Math.max(lo, n));
/**
* Resolves the boundaries the way the HTML spec does: `max` below `min` becomes
* `min`; `value` and `optimum` clamp into [min, max]; `low` clamps into
* [min, max]; `high` clamps into [low, max]. A NaN or missing value reads as min.
*/
function resolveMeter(range) {
	const min = finite(range.min, 0);
	const max = Math.max(min, finite(range.max, 100));
	const value = clampTo(finite(range.value, min), min, max);
	const low = clampTo(finite(range.low, min), min, max);
	return {
		value,
		min,
		max,
		low,
		high: clampTo(finite(range.high, max), low, max),
		optimum: clampTo(finite(range.optimum, (min + max) / 2), min, max)
	};
}
/**
* Which zone the value falls in (the `<meter>` gauge region):
* - optimum between low and high: [low, high] is optimum, either side suboptimal;
* - optimum below low: below low is optimum, [low, high] suboptimal, above high critical;
* - optimum above high: above high is optimum, [low, high] suboptimal, below low critical.
*/
function meterZone(range) {
	const { value, low, high, optimum } = resolveMeter(range);
	if (optimum >= low && optimum <= high) return value >= low && value <= high ? "optimum" : "suboptimal";
	if (optimum < low) {
		if (value < low) return "optimum";
		return value <= high ? "suboptimal" : "critical";
	}
	if (value > high) return "optimum";
	return value >= low ? "suboptimal" : "critical";
}
/** The resolved range with its percentage (clamped: the value is) and zone. */
function meterState(range) {
	const resolved = resolveMeter(range);
	return {
		...resolved,
		percent: resolved.max === resolved.min ? 0 : valueToPercent(resolved.value, resolved.min, resolved.max),
		zone: meterZone(range)
	};
}
/** The default: the rounded percent of the range ("62%"). */
const percentMeterFormat = (state) => `${Math.round(state.percent)}%`;
/**
* The value as text for Base UI's `Meter.Root`: `value` itself through `Intl.NumberFormat(locale, format)`; without
* `format` a percentage of 100 (so 50 reads "50%"), like Progress's.
*/
function formatMeterValue(value, locale, format) {
	return formatProgressValue(value, locale, format);
}
/** The default `aria-valuetext` of `Meter.Root`: the formatted value when a `format` is given, else `value%`. */
function meterValueText(formattedValue, value, hasFormat) {
	return hasFormat ? formattedValue : `${value}%`;
}
//#endregion
export { DEFAULT_METER_MAX, METER_ZONES, formatMeterValue, meterState, meterValueText, meterZone, percentMeterFormat, resolveMeter };
