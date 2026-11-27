import { clamp, formatNumber } from "./math.js";
import { valueToPercent } from "./progress.js";
//#region src/core/slider.ts
/** Ascending comparator for `Array.prototype.sort`. */
function ascending(a, b) {
	return a - b;
}
/** Decimal places needed to write `num` exactly (`0.25` → 2, `1e-8` → 8, `10` → 0). */
function decimalPrecision(num) {
	if (num === 0) return 0;
	if (Math.abs(num) < 1) {
		const parts = num.toExponential().split("e-");
		const mantissaDecimals = parts[0]?.split(".")[1];
		return (mantissaDecimals ? mantissaDecimals.length : 0) + Number.parseInt(parts[1] ?? "0", 10);
	}
	const decimals = num.toString().split(".")[1];
	return decimals ? decimals.length : 0;
}
/** The step grid point (`min + n * step`) nearest `value`, without floating point dust (`0.1 * 3` → `0.3`). */
function roundValueToStep(value, step, min) {
	const nearest = Math.round((value - min) / step) * step + min;
	return Number(nearest.toFixed(Math.max(decimalPrecision(step), decimalPrecision(min))));
}
/** {@link valueToPercent} for every value, each clamped to 0–100. */
function valuesToPercents(values, min, max) {
	return values.map((value) => clamp(valueToPercent(value, min, max), 0, 100));
}
/** A copy of `array` with `index` replaced, sorted ascending. */
function replaceAt(array, index, value) {
	const output = array.slice();
	output[index] = value;
	return output.toSorted(ascending);
}
/**
* The value a thumb takes when a native `<input type=range>` reports `valueInput`: clamped to `[min, max]`,
* and for a range bound to its neighbours then re-sorted into the whole array.
*/
function sliderValueFor(valueInput, index, min, max, range, values) {
	const bounded = clamp(valueInput, min, max);
	if (!range) return bounded;
	const previous = index > 0 ? values[index - 1] : void 0;
	const next = index < values.length - 1 ? values[index + 1] : void 0;
	return replaceAt(values, index, clamp(bounded, previous ?? Number.NEGATIVE_INFINITY, next ?? Number.POSITIVE_INFINITY));
}
/** True when every neighbouring pair of a range is at least `step * minStepsBetweenValues` apart (a single value always is). */
function hasMinimumDistance(values, step, minStepsBetweenValues) {
	if (typeof values === "number") return true;
	let smallest = Number.POSITIVE_INFINITY;
	for (let i = 0; i < values.length - 1; i += 1) smallest = Math.min(smallest, Math.abs((values[i] ?? 0) - (values[i + 1] ?? 0)));
	return smallest >= step * minStepsBetweenValues;
}
/** Move thumb `index` to `nextValue` and push its neighbours along so the minimum distance holds. */
function pushThumbValues({ values, index, nextValue, min, max, step, minStepsBetweenValues, initialValues }) {
	if (values.length === 0) return [];
	const next = values.slice();
	const gap = step * minStepsBetweenValues;
	const last = next.length - 1;
	const baseline = initialValues ?? values;
	next[index] = clamp(nextValue, min + index * gap, max - (last - index) * gap);
	for (let i = index + 1; i <= last; i += 1) {
		const minAllowed = (next[i - 1] ?? 0) + gap;
		const maxAllowed = max - (last - i) * gap;
		const initial = baseline[i] ?? next[i] ?? 0;
		let candidate = Math.max(next[i] ?? 0, minAllowed);
		if (initial < candidate) candidate = Math.max(initial, minAllowed);
		next[i] = clamp(candidate, minAllowed, maxAllowed);
	}
	for (let i = index - 1; i >= 0; i -= 1) {
		const maxAllowed = (next[i + 1] ?? 0) - gap;
		const minAllowed = min + i * gap;
		const initial = baseline[i] ?? next[i] ?? 0;
		let candidate = Math.min(next[i] ?? 0, maxAllowed);
		if (initial > candidate) candidate = Math.min(initial, maxAllowed);
		next[i] = clamp(candidate, minAllowed, maxAllowed);
	}
	return next.map((v) => Number(v.toFixed(12)));
}
const SWAP_EPSILON = 1e-7;
/** Resolve a drag of thumb `pressedIndex` to `nextValue` under a collision behaviour (see {@link ThumbCollisionBehavior}). */
function resolveThumbCollision({ behavior, values, currentValues, initialValues, pressedIndex, nextValue, min, max, step, minStepsBetweenValues }) {
	const active = currentValues ?? values;
	const baseline = initialValues ?? values;
	if (active.length <= 1) return {
		value: nextValue,
		thumbIndex: 0,
		didSwap: false
	};
	const gap = step * minStepsBetweenValues;
	const bounded = () => {
		const candidate = active.slice();
		const previous = candidate[pressedIndex - 1];
		const next = candidate[pressedIndex + 1];
		const lower = previous != null ? previous + gap : min;
		const upper = next != null ? next - gap : max;
		const value = Number(clamp(nextValue, lower, upper).toFixed(12));
		candidate[pressedIndex] = value;
		return {
			candidate,
			previous,
			next,
			value
		};
	};
	if (behavior === "push") return {
		value: pushThumbValues({
			values: active,
			index: pressedIndex,
			nextValue,
			min,
			max,
			step,
			minStepsBetweenValues
		}),
		thumbIndex: pressedIndex,
		didSwap: false
	};
	if (behavior !== "swap") return {
		value: bounded().candidate,
		thumbIndex: pressedIndex,
		didSwap: false
	};
	const pressedStart = active[pressedIndex] ?? 0;
	const { candidate, previous, next, value: pressedValue } = bounded();
	const forward = nextValue > pressedStart && next != null && nextValue >= next - SWAP_EPSILON;
	const backward = nextValue < pressedStart && previous != null && nextValue <= previous + SWAP_EPSILON;
	if (!forward && !backward) return {
		value: candidate,
		thumbIndex: pressedIndex,
		didSwap: false
	};
	const target = forward ? pressedIndex + 1 : pressedIndex - 1;
	const initialForPush = candidate.map((_, i) => i === pressedIndex ? pressedValue : baseline[i] ?? active[i] ?? 0);
	const adjusted = pushThumbValues({
		values: candidate,
		index: target,
		nextValue: forward ? Math.max(nextValue, candidate[target] ?? nextValue) : Math.min(nextValue, candidate[target] ?? nextValue),
		min,
		max,
		step,
		minStepsBetweenValues,
		initialValues: initialForPush
	});
	const neighbor = forward ? target - 1 : target + 1;
	if (neighbor >= 0 && neighbor < adjusted.length) {
		const before = adjusted[neighbor - 1];
		const after = adjusted[neighbor + 1];
		let lower = before != null ? before + gap : min;
		lower = Math.max(lower, min + neighbor * gap);
		let upper = after != null ? after - gap : max;
		upper = Math.min(upper, max - (adjusted.length - 1 - neighbor) * gap);
		adjusted[neighbor] = Number(clamp(pressedValue, lower, upper).toFixed(12));
	}
	return {
		value: adjusted,
		thumbIndex: target,
		didSwap: true
	};
}
/** Keys a thumb answers to. */
const SLIDER_KEYS = [
	"ArrowUp",
	"ArrowDown",
	"ArrowLeft",
	"ArrowRight",
	"Home",
	"End",
	"PageUp",
	"PageDown"
];
/** True for a key a slider thumb handles. */
function isSliderKey(key) {
	return SLIDER_KEYS.includes(key);
}
function stepped(thumbValue, increment, direction, min, max) {
	const value = direction === 1 ? thumbValue + increment : thumbValue - increment;
	const rounded = Number(value.toFixed(Math.max(decimalPrecision(thumbValue), decimalPrecision(increment), decimalPrecision(min))));
	return clamp(rounded, min, max);
}
/**
* The value a key press asks for, or `null` for a key that does nothing: arrows move one `step` (`largeStep`
* with Shift; Right and Left swap under RTL), PageUp and PageDown move `largeStep`, Home and End jump to the
* ends, a range thumb stopping `step * minStepsBetweenValues` short of its neighbour.
*/
function sliderKeyValue({ key, shiftKey, values, index, min, max, step, largeStep, minStepsBetweenValues, rtl }) {
	const rounded = roundValueToStep(values[index] ?? min, step, min);
	const amount = shiftKey ? largeStep : step;
	const range = values.length > 1;
	switch (key) {
		case "ArrowUp": return stepped(rounded, amount, 1, min, max);
		case "ArrowRight": return stepped(rounded, amount, rtl ? -1 : 1, min, max);
		case "ArrowDown": return stepped(rounded, amount, -1, min, max);
		case "ArrowLeft": return stepped(rounded, amount, rtl ? 1 : -1, min, max);
		case "PageUp": return stepped(rounded, largeStep, 1, min, max);
		case "PageDown": return stepped(rounded, largeStep, -1, min, max);
		case "End": {
			const next = values[index + 1];
			return range && next !== void 0 && Number.isFinite(next) ? next - step * minStepsBetweenValues : max;
		}
		case "Home": {
			const previous = values[index - 1];
			return range && previous !== void 0 && Number.isFinite(previous) ? previous + step * minStepsBetweenValues : min;
		}
	}
}
/** The step-snapped, clamped value under the pointer. Horizontal grows from the left (right under RTL), vertical from the bottom. */
function sliderValueFromPointer({ x, y, rect, vertical, rtl, offsetStart, offsetEnd, insetThumbOffset, thumbCenterOffset, min, max, step }) {
	const controlSize = (vertical ? rect.height : rect.width) - offsetStart - offsetEnd - insetThumbOffset * 2;
	const fingerX = x - thumbCenterOffset;
	const fingerY = y - thumbCenterOffset;
	const valueSize = vertical ? rect.bottom - fingerY - offsetEnd : (rtl ? rect.right - fingerX : fingerX - rect.left) - offsetStart;
	const rescaled = clamp((valueSize - insetThumbOffset) / controlSize, 0, 1);
	return clamp(roundValueToStep((max - min) * rescaled + min, step, min), min, max);
}
/**
* The thumb nearest `pointer` along the slider axis, given each thumb's centre (a later thumb wins a tie, so
* pressing past two stacked thumbs picks the one that can still move toward the end). `-1` for no thumbs.
*/
function nearestThumbIndex(pointer, centres) {
	let best = -1;
	let bestDistance = Number.POSITIVE_INFINITY;
	for (let i = 0; i < centres.length; i += 1) {
		const distance = Math.abs(pointer - (centres[i] ?? 0));
		if (distance <= bestDistance) {
			best = i;
			bestDistance = distance;
		}
	}
	return best;
}
/**
* The `aria-valuetext` a thumb gets when the app gives none: "start range" / "end range" after the value for a
* two-thumb range, the formatted value when a `format` is set, otherwise nothing (the native range input
* announces its number).
*/
function defaultValueText(values, index, locale, format) {
	const value = values[index];
	if (index < 0 || value === void 0) return void 0;
	if (values.length === 2) return `${formatNumber(value, locale, format)} ${index === 0 ? "start" : "end"} range`;
	return format ? formatNumber(value, locale, format) : void 0;
}
//#endregion
export { SLIDER_KEYS, ascending, decimalPrecision, defaultValueText, hasMinimumDistance, isSliderKey, nearestThumbIndex, pushThumbValues, replaceAt, resolveThumbCollision, roundValueToStep, sliderKeyValue, sliderValueFor, sliderValueFromPointer, valuesToPercents };
