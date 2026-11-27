//#region src/core/format.ts
/** Values at or above this switch an axis to compact notation. */
const COMPACT_FROM = 1e4;
const DATE_FORMATS = {
	minute: {
		hour: "numeric",
		minute: "2-digit"
	},
	hour: { hour: "numeric" },
	day: {
		month: "short",
		day: "numeric"
	},
	month: { month: "short" },
	year: { year: "numeric" }
};
/** The default `ChartFormats` on Intl, for one locale (the reader's when omitted) and one time zone (the system's when omitted). */
function createIntlFormats(options = {}) {
	const locale = options.locale === void 0 ? void 0 : [...typeof options.locale === "string" ? [options.locale] : options.locale];
	const { timeZone } = options;
	const compactFormat = new Intl.NumberFormat(locale, {
		notation: "compact",
		maximumFractionDigits: 1,
		...options.number
	});
	const plain = new Intl.NumberFormat(locale, {
		maximumFractionDigits: 2,
		...options.number
	});
	const percent = new Intl.NumberFormat(locale, {
		style: "percent",
		maximumFractionDigits: 1
	});
	const monthYear = new Intl.DateTimeFormat(locale, {
		month: "short",
		year: "numeric",
		timeZone
	});
	const long = new Intl.DateTimeFormat(locale, {
		year: "numeric",
		month: "short",
		day: "numeric",
		timeZone
	});
	const dates = Object.fromEntries(Object.entries(DATE_FORMATS).map(([unit, o]) => [unit, new Intl.DateTimeFormat(locale, {
		...o,
		timeZone
	})]));
	const isJanuary = (v) => timeZone === void 0 ? new Date(v).getMonth() === 0 : timeZone === "UTC" ? new Date(v).getUTCMonth() === 0 : monthNumber(v, timeZone) === 1;
	return {
		number: (v) => plain.format(v),
		compact: (v) => Math.abs(v) < COMPACT_FROM ? plain.format(v) : compactFormat.format(v),
		percent: (v) => percent.format(v),
		date: (v, unit = "day") => unit === "month" && isJanuary(v) ? monthYear.format(v) : (dates[unit] ?? long).format(v),
		dateLong: (v) => long.format(v),
		axis: (ticks) => {
			return ticks.reduce((max, v) => Math.max(max, Math.abs(v)), 0) >= COMPACT_FROM ? (v) => compactFormat.format(v) : (v) => plain.format(v);
		},
		...timeZone === void 0 ? {} : { timeZone }
	};
}
/** The month (1–12) of an instant in an IANA time zone. */
function monthNumber(v, timeZone) {
	return Number(new Intl.DateTimeFormat("en-US", {
		month: "numeric",
		timeZone
	}).format(v));
}
/** The formats charts use when no `ChartConfigProvider` supplies others: Intl in the reader's locale. */
const DEFAULT_FORMATS = createIntlFormats();
/** Short numbers for ticks (the default formats' `compact`). */
function formatCompact(value) {
	return DEFAULT_FORMATS.compact(value);
}
/** One axis' tick formatter (the default formats' `axis`). */
function axisFormatter(ticks) {
	return DEFAULT_FORMATS.axis(ticks);
}
/** Full numbers (the default formats' `number`). */
function formatNumber(value) {
	return DEFAULT_FORMATS.number(value);
}
/** A share as a percentage (the default formats' `percent`). */
function formatPercent(value) {
	return DEFAULT_FORMATS.percent(value);
}
/** A date at an axis granularity (the default formats' `date`). */
function formatDate(value, unit = "day") {
	return DEFAULT_FORMATS.date(value, unit);
}
/** A full date (the default formats' `dateLong`). */
function formatDateLong(value) {
	return DEFAULT_FORMATS.dateLong(value);
}
//#endregion
export { DEFAULT_FORMATS, axisFormatter, createIntlFormats, formatCompact, formatDate, formatDateLong, formatNumber, formatPercent };
