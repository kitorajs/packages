//#region src/core/values.ts
/** Every error a cell can show. `#CIRC!` marks a formula that depends on itself. */
const ERROR_CODES = [
	"#DIV/0!",
	"#REF!",
	"#NAME?",
	"#VALUE!",
	"#CIRC!",
	"#ERROR!",
	"#N/A"
];
/** Makes the error value for `error`. */
function sheetError(error) {
	return { error };
}
/** Whether a computed value is an error rather than a number, text, boolean or blank. */
function isError(value) {
	return typeof value === "object" && value !== null;
}
/** The number formats the toolbar offers. `general` prints numbers as typed. */
const NUMBER_FORMATS = [
	"general",
	"number",
	"currency",
	"percent",
	"date"
];
/** The horizontal alignments a cell can take. */
const ALIGNMENTS = [
	"left",
	"center",
	"right"
];
/** Fraction digits used when a format sets none (Excel's defaults). */
const DEFAULT_DECIMALS = {
	general: 0,
	number: 2,
	currency: 2,
	percent: 0,
	date: 0
};
/** The most fraction digits the decimals buttons go to. */
const MAX_DECIMALS = 10;
const NUMBER = /^[-+]?(\d{1,3}(,\d{3})+|\d+)?(\.\d+)?([eE][-+]?\d+)?$/;
const PERCENT = /^([-+]?\d*\.?\d+)%$/;
const CURRENCY = /^(-?)\$(\d{1,3}(,\d{3})+|\d+)(\.\d+)?$/;
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const MS_PER_DAY = 864e5;
/** Day 0 of the serial date system Excel and Sheets use (so serial 45000 is the same day everywhere). */
const SERIAL_EPOCH = Date.UTC(1899, 11, 30);
/** Year, month (1-12) and day → serial day number. */
function dateSerial(year, month, day) {
	return (Date.UTC(year, month - 1, day) - SERIAL_EPOCH) / MS_PER_DAY;
}
/** Serial day number → `YYYY-MM-DD`. */
function serialToIso(serial) {
	return new Date(SERIAL_EPOCH + Math.floor(serial) * MS_PER_DAY).toISOString().slice(0, 10);
}
/**
* Parse what a user typed into a constant. A leading apostrophe forces text
* (`'0042` stays `"0042"`); formulas (`=…`) are the engine's job, not this one.
*/
function parseLiteral(input) {
	if (input.startsWith("'")) return { value: input.slice(1) };
	const text = input.trim();
	if (text === "") return { value: null };
	if (NUMBER.test(text) && /\d/.test(text)) return { value: Number(text.replaceAll(",", "")) };
	const pct = PERCENT.exec(text);
	if (pct) return {
		value: Number(pct[1]) / 100,
		inferred: "percent"
	};
	const cur = CURRENCY.exec(text);
	if (cur) return {
		value: Number(`${cur[1]}${(cur[2] ?? "").replaceAll(",", "")}${cur[4] ?? ""}`),
		inferred: "currency"
	};
	const date = ISO_DATE.exec(text);
	if (date) {
		const [y, m, d] = [
			Number(date[1]),
			Number(date[2]),
			Number(date[3])
		];
		if (m >= 1 && m <= 12 && d >= 1 && d <= 31) return {
			value: dateSerial(y, m, d),
			inferred: "date"
		};
	}
	const upper = text.toUpperCase();
	if (upper === "TRUE" || upper === "FALSE") return { value: upper === "TRUE" };
	return { value: input };
}
/** Locale the default formatter prints numbers in. */
const DEFAULT_LOCALE = "en-US";
/** ISO 4217 code the default formatter's currency format uses. */
const DEFAULT_CURRENCY = "USD";
/** Significant digits a general-format number prints with (floating-point noise like 0.1+0.2 stays hidden). */
const GENERAL_PRECISION = 12;
/** The default formatter, for a locale and currency of your choice. Errors, booleans and text print the same in every locale. */
function createValueFormatter(options = {}) {
	const locale = options.locale ?? "en-US";
	const currency = options.currency ?? "USD";
	const date = options.date ?? serialToIso;
	const cache = /* @__PURE__ */ new Map();
	const intl = (decimals, style) => {
		const id = `${style}:${decimals}`;
		let f = cache.get(id);
		if (!f) {
			f = new Intl.NumberFormat(locale, {
				style,
				currency,
				minimumFractionDigits: decimals,
				maximumFractionDigits: decimals
			});
			cache.set(id, f);
		}
		return f;
	};
	return { format(value, format, inferred) {
		if (value === null) return "";
		if (isError(value)) return value.error;
		if (typeof value === "boolean") return value ? "TRUE" : "FALSE";
		if (typeof value === "string") return value;
		if (!Number.isFinite(value)) return "#VALUE!";
		const kind = format?.num ?? inferred ?? "general";
		const decimals = format?.decimals ?? DEFAULT_DECIMALS[kind];
		switch (kind) {
			case "general": return String(Number(value.toPrecision(GENERAL_PRECISION)));
			case "number": return intl(decimals, "decimal").format(value);
			case "currency": return intl(decimals, "currency").format(value);
			case "percent": return intl(decimals, "percent").format(value);
			case "date": return date(value);
		}
	} };
}
/** The formatter a store uses when the host passes none (en-US, USD, ISO dates). */
const defaultValueFormatter = createValueFormatter();
/** The text a cell shows for `value` under `format` (falling back to the format the input implied), with the default formatter. */
function formatValue(value, format, inferred) {
	return defaultValueFormatter.format(value, format, inferred);
}
/** Where a value sits in its cell when the format sets no alignment: numbers right, text left. */
function defaultAlign(value) {
	if (typeof value === "number") return "right";
	if (typeof value === "boolean" || isError(value)) return "center";
	return "left";
}
/** Two formats are equal when every field matches (absent and undefined are the same). */
function sameFormat(a, b) {
	return a?.num === b?.num && a?.decimals === b?.decimals && a?.bold === b?.bold && a?.italic === b?.italic && a?.align === b?.align;
}
/** A format with its empty fields dropped; `undefined` when nothing is left. */
function compactFormat(format) {
	const out = {};
	if (format.num && format.num !== "general") out.num = format.num;
	if (format.decimals !== void 0) out.decimals = format.decimals;
	if (format.bold) out.bold = true;
	if (format.italic) out.italic = true;
	if (format.align) out.align = format.align;
	return Object.keys(out).length === 0 ? void 0 : out;
}
//#endregion
export { ALIGNMENTS, DEFAULT_CURRENCY, DEFAULT_DECIMALS, DEFAULT_LOCALE, ERROR_CODES, MAX_DECIMALS, NUMBER_FORMATS, compactFormat, createValueFormatter, dateSerial, defaultAlign, defaultValueFormatter, formatValue, isError, parseLiteral, sameFormat, serialToIso, sheetError };
