import { clamp, formatNumber } from "./math.js";
//#region src/core/number.ts
/** Characters people type for "minus": hyphen-minus, the Unicode minus sign, figure and en dashes, small and full-width hyphen-minus. */
const MINUS_SIGNS = [
	"-",
	"−",
	"‒",
	"–",
	"﹣",
	"－"
];
/** Characters accepted as "plus". */
const PLUS_SIGNS = ["+", "＋"];
/** Every whitespace a formatter or a person may put between groups: space, no-break space, narrow no-break space, thin space. */
const SPACES = /[\s   ]/g;
/** A complete plain number once separators are normalised. */
const COMPLETE = /^[+-]?(?:\d+\.?\d*|\.\d+)$/;
/** A number still being typed: may be empty, a lone sign, or end in the decimal point. */
const PARTIAL = /^[+-]?\d*\.?\d*$/;
/** Sample values whose formatted parts expose every symbol and affix (both plural forms of a unit). */
const SAMPLES = [
	-1234567.891,
	1,
	2
];
const OTHER_NUMERAL_SETS = [
	[
		"٠",
		"١",
		"٢",
		"٣",
		"٤",
		"٥",
		"٦",
		"٧",
		"٨",
		"٩"
	],
	[
		"۰",
		"۱",
		"۲",
		"۳",
		"۴",
		"۵",
		"۶",
		"۷",
		"۸",
		"۹"
	],
	[
		"０",
		"１",
		"２",
		"３",
		"４",
		"５",
		"６",
		"７",
		"８",
		"９"
	]
];
/** Han numerals and both forms of zero. */
const HAN_NUMERALS = [
	["零", 0],
	["〇", 0],
	["一", 1],
	["二", 2],
	["三", 3],
	["四", 4],
	["五", 5],
	["六", 6],
	["七", 7],
	["八", 8],
	["九", 9]
];
const OTHER_NUMERAL_VALUES = /* @__PURE__ */ new Map([...OTHER_NUMERAL_SETS.flatMap((set) => set.map((ch, d) => [ch, d])), ...HAN_NUMERALS]);
const OTHER_NUMERALS = /* @__PURE__ */ new RegExp(`[${[...OTHER_NUMERAL_VALUES.keys()].join("")}]`, "g");
const formatCache = /* @__PURE__ */ new Map();
const symbolCache = /* @__PURE__ */ new Map();
/** A locale as the cache key: a tag, a list of tags or an `Intl.Locale` all print as their tags. */
const localeKey = (locale) => locale === void 0 || locale === null ? "" : Array.isArray(locale) ? locale.join(",") : String(locale);
const cacheKey = (locale, options) => `${localeKey(locale)}|${JSON.stringify(options ?? {})}`;
/** A cached `Intl.NumberFormat` for one locale + options pair (a field formats on every keystroke). */
function numberFormat(locale, options) {
	const key = cacheKey(locale, options);
	const hit = formatCache.get(key);
	if (hit) return hit;
	const made = new Intl.NumberFormat(locale, options);
	formatCache.set(key, made);
	return made;
}
/** The group and decimal separators, affixes and digits for a locale + options pair (cached). */
function numberSymbols(locale, options) {
	const key = cacheKey(locale, options);
	const hit = symbolCache.get(key);
	if (hit) return hit;
	const plainParts = new Intl.NumberFormat(locale, {
		numberingSystem: options?.numberingSystem,
		minimumFractionDigits: 1,
		useGrouping: true
	}).formatToParts(-1234567.5);
	const group = plainParts.find((p) => p.type === "group")?.value ?? ",";
	const decimal = plainParts.find((p) => p.type === "decimal")?.value ?? ".";
	const styled = numberFormat(locale, options);
	const affixes = /* @__PURE__ */ new Set();
	for (const sample of SAMPLES) for (const part of styled.formatToParts(sample)) if (part.type === "currency" || part.type === "unit" || part.type === "percentSign" || part.type === "literal") {
		const trimmed = part.value.replace(SPACES, "");
		if (trimmed !== "") affixes.add(trimmed);
	}
	if (options?.currency) affixes.add(options.currency.toUpperCase());
	const digitFormat = new Intl.NumberFormat(locale, {
		numberingSystem: options?.numberingSystem,
		useGrouping: false
	});
	const digits = Array.from({ length: 10 }, (_, d) => digitFormat.format(d));
	const made = {
		group,
		decimal,
		affixes: [...affixes].toSorted((a, b) => b.length - a.length),
		digits,
		percent: options?.style === "percent"
	};
	symbolCache.set(key, made);
	return made;
}
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Turns typed text into a plain `[+-]digits.digits` string (or something that will fail the plain-number test). */
function normalise(text, symbols) {
	let out = text.replace(SPACES, "");
	for (const affix of symbols.affixes) out = out.replace(new RegExp(escapeRegExp(affix), "gi"), "");
	symbols.digits.forEach((digit, d) => {
		if (digit !== String(d)) out = out.split(digit).join(String(d));
	});
	out = out.replace(OTHER_NUMERALS, (ch) => String(OTHER_NUMERAL_VALUES.get(ch)));
	out = out.split("．").join(".").split("٫").join(".").split("，").join("").split("٬").join("");
	for (const minus of MINUS_SIGNS) out = out.split(minus).join("-");
	for (const plus of PLUS_SIGNS) out = out.split(plus).join("+");
	if (symbols.group.replace(SPACES, "") !== "") out = out.split(symbols.group).join("");
	if (symbols.decimal !== ".") out = out.split(symbols.decimal).join(".");
	const trailing = /^(\d*\.?\d*)([+-])$/.exec(out);
	return trailing ? `${trailing[2]}${trailing[1]}` : out;
}
/** Digits after the decimal point of a number, exponent notation included (1e-7 → 7). */
function decimalsOf(n) {
	if (!Number.isFinite(n)) return 0;
	const [mantissa, exponent] = String(n).toLowerCase().split("e");
	const fraction = mantissa.split(".")[1]?.length ?? 0;
	return Math.max(0, fraction - Number(exponent ?? 0));
}
/** `n` rounded to `digits` decimals, with the binary noise removed (0.1 + 0.2 → 0.3). */
function roundTo(n, digits) {
	return Number(n.toFixed(Math.min(100, Math.max(0, digits))));
}
/**
* Reads typed text in `locale` back into a number, or null when it is empty, a
* lone sign or not a number. Group separators are dropped wherever they are, the
* locale's decimal separator is the only one read as decimal, any minus variant
* works, and currency, unit and percent affixes are ignored. With
* `style: "percent"` the result is the shown number ÷ 100 ("15 %" → 0.15). No
* rounding and no clamping; see {@link intlNumberFormatter} for those.
*/
function parseNumber(text, locale, options) {
	const symbols = numberSymbols(locale, options);
	const plain = normalise(text, symbols);
	if (!COMPLETE.test(plain)) return null;
	const value = Number(plain);
	if (!Number.isFinite(value)) return null;
	if (!symbols.percent) return value;
	const shownDecimals = plain.split(".")[1]?.length ?? 0;
	return roundTo(value / 100, shownDecimals + 2);
}
/** True while `text` could still become a number in `locale` (empty, "-", "12,"), so a field can refuse other keystrokes. */
function isPartialNumber(text, locale, options) {
	return PARTIAL.test(normalise(text, numberSymbols(locale, options)));
}
/** The decimals the formatter shows for a value (percent adds two, since the value is a fraction). */
function formatPrecision(locale, options) {
	const shown = numberFormat(locale, options).resolvedOptions().maximumFractionDigits ?? 3;
	return options?.style === "percent" ? shown + 2 : shown;
}
/** `value` held inside `[min, max]` (either bound may be missing). */
function clampNumber(value, min, max) {
	let out = value;
	if (min !== void 0 && out < min) out = min;
	if (max !== void 0 && out > max) out = max;
	return out;
}
/**
* The spinbutton key table (WAI-ARIA spinbutton): ↑/↓ step, Shift+↑/↓ and
* PageUp/PageDown take the large step, Home/End go to min/max. Returns null for
* every other key, so typing stays the input's own.
*/
function numberFieldKeyAction(key, shift = false) {
	switch (key) {
		case "ArrowUp": return shift ? "incrementLarge" : "increment";
		case "ArrowDown": return shift ? "decrementLarge" : "decrement";
		case "PageUp": return "incrementLarge";
		case "PageDown": return "decrementLarge";
		case "Home": return "toMin";
		case "End": return "toMax";
		default: return null;
	}
}
/**
* The default number formatter: Intl formatting, locale-aware parsing
* ({@link parseNumber}), rounded to the decimals the format shows, so the
* committed value is exactly the one on screen.
*/
const intlNumberFormatter = {
	format: (value, locale, options) => formatNumber(value, locale, options),
	parse: (text, locale, options) => {
		const raw = parseNumber(text, locale, options);
		return raw === null ? null : roundTo(raw, formatPrecision(locale, options));
	},
	accepts: (text, locale, options) => isPartialNumber(text, locale, options)
};
/** A typed value through a formatter's parse, then held inside `[min, max]`; null stays null. */
function commitNumber(text, formatter, locale, options, min, max) {
	const parsed = formatter.parse(text, locale, options);
	return parsed === null ? null : clampNumber(parsed, min, max);
}
/** Float noise left by adding steps (0.1 + 0.2) is rounded away at this fraction of a step. */
const STEP_EPSILON_FACTOR = 1e-10;
/**
* `value` rounded to the decimals the format keeps (its maximum, at least its minimum), so float noise (0.30000000000000004)
* never reaches a value; without a format's maximum it keeps 15 significant digits, the most a double holds exactly.
*/
function removeFloatingPointErrors(value, options) {
	if (!Number.isFinite(value)) return value;
	const explicit = options?.maximumFractionDigits;
	if (explicit === void 0) return Number(value.toPrecision(15));
	return roundTo(value, Math.max(explicit, options?.minimumFractionDigits ?? 0));
}
/**
* The grid point at or beyond `value`: `mode` "directional" moves toward the sign of `step` (floor for a step up,
* ceil for a step down), "nearest" rounds. The grid starts at `base`.
*/
function snapToStep(value, base, step, mode = "directional") {
	if (step === 0) return value;
	const size = Math.abs(step);
	const direction = Math.sign(step);
	const tolerance = size * STEP_EPSILON_FACTOR * direction;
	const divisor = mode === "nearest" ? step : size;
	const raw = (value - base + tolerance) / divisor;
	return base + (mode === "nearest" ? Math.round(raw) : direction > 0 ? Math.floor(raw) : Math.ceil(raw)) * (mode === "nearest" ? step : size);
}
/**
* Base UI's value validation: clamp to `[min, max]`, snap to the step's multiples when a step was taken and
* `snapOnStep` is on (from `min`, or from 0 without one or for the small step), then drop float noise. Null stays null.
*/
function toValidatedNumber(value, { step, snapGrid, format, min, max, snapOnStep = false, small = false, clamp: shouldClamp = true } = {}) {
	if (value === null) return null;
	const held = shouldClamp ? clamp(value, min ?? Number.MIN_SAFE_INTEGER, max ?? Number.MAX_SAFE_INTEGER) : value;
	if (step != null && snapOnStep) {
		if (step === 0) return removeFloatingPointErrors(held, format);
		const grid = snapGrid === void 0 ? step : Math.sign(step) * Math.abs(snapGrid);
		return removeFloatingPointErrors(snapToStep(held, small || min === void 0 ? 0 : min, grid, small ? "nearest" : "directional"), format);
	}
	return removeFloatingPointErrors(held, format);
}
//#endregion
export { MINUS_SIGNS, clampNumber, commitNumber, decimalsOf, formatPrecision, intlNumberFormatter, isPartialNumber, numberFieldKeyAction, numberFormat, numberSymbols, parseNumber, removeFloatingPointErrors, roundTo, snapToStep, toValidatedNumber };
