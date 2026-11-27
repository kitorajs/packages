//#region src/core/format.ts
/** Shown for a value that cannot be formatted (NaN, Infinity, an invalid date). */
const UNFORMATTABLE = "—";
/**
* `1,234.5`, `$1,234.50`, `12%`, `3.2 km/h`, `12K`: `Intl.NumberFormat` with `options` (style
* `decimal` / `currency` / `percent` / `unit`, `notation: "compact"`, digits) in `locale`
* (the runtime's when omitted). Non-finite values render as `—`.
*/
function formatNumber(value, locale, options) {
	if (!Number.isFinite(value)) return "—";
	return new Intl.NumberFormat(locale, options).format(value);
}
/** How byte sizes step: `binary` divides by 1024 and names IEC units (KiB, MiB); `decimal` divides by 1000 and names SI units (kB, MB) in the locale's own words. */
const BYTE_UNIT_SYSTEMS = ["binary", "decimal"];
/** The step between byte units in each system. */
const BYTE_BASE = {
	binary: 1024,
	decimal: 1e3
};
/** IEC symbols for the binary system. `Intl` has no sanctioned kibibyte unit, and IEC symbols are not translated, so the number is localized and the symbol is not. */
const IEC_SYMBOLS = [
	"B",
	"KiB",
	"MiB",
	"GiB",
	"TiB",
	"PiB"
];
/** `Intl`'s sanctioned SI byte units, smallest first; the locale names them (`kB`, `Byte`, `Ko`). */
const SI_UNITS = [
	"byte",
	"kilobyte",
	"megabyte",
	"gigabyte",
	"terabyte",
	"petabyte"
];
/** Fraction digits a size keeps by default: `1.5 MiB`, never `1.4648 MiB`. */
const DEFAULT_BYTE_FRACTION_DIGITS = 1;
/**
* A byte count as a size: `0 B`, `1,023 B`, `1 KiB`, `976.6 KiB` (binary) or `1 MB` (decimal),
* in `locale`. The unit is picked from the magnitude, so a negative delta reads `-1.5 KiB`; a
* value that rounds up to the next step moves to the next unit (`1 MiB`, never `1,024 KiB`).
* Non-finite values render as `—`.
*/
function formatBytes(bytes, locale, options = {}) {
	if (!Number.isFinite(bytes)) return "—";
	const units = options.units ?? "binary";
	const digits = options.maximumFractionDigits ?? DEFAULT_BYTE_FRACTION_DIGITS;
	const { index, scaled } = scaleBytes(bytes, BYTE_BASE[units], IEC_SYMBOLS.length - 1, digits);
	const fraction = index === 0 ? 0 : digits;
	if (units === "decimal") {
		const unit = SI_UNITS[index] ?? "byte";
		return new Intl.NumberFormat(locale, {
			style: "unit",
			unit,
			unitDisplay: options.unitDisplay ?? "short",
			maximumFractionDigits: fraction
		}).format(scaled);
	}
	return `${new Intl.NumberFormat(locale, { maximumFractionDigits: fraction }).format(scaled)} ${IEC_SYMBOLS[index] ?? "B"}`;
}
/** The unit index and scaled value for `bytes`, moving up one unit when rounding would reach `base`. */
function scaleBytes(bytes, base, maxIndex, fractionDigits) {
	const abs = Math.abs(bytes);
	let index = 0;
	while (index < maxIndex && abs >= base ** (index + 1)) index += 1;
	const factor = 10 ** (index === 0 ? 0 : fractionDigits);
	if (Math.round(abs / base ** index * factor) / factor >= base && index < maxIndex) index += 1;
	return {
		index,
		scaled: Math.sign(bytes) * (abs / base ** index)
	};
}
/** The default date form: `Oct 15, 2026`. */
const DEFAULT_DATE_OPTIONS = { dateStyle: "medium" };
/**
* A date (and/or time) in `locale`: `Intl.DateTimeFormat` with `options` (`dateStyle`,
* `timeStyle`, `timeZone`, or field-by-field), default `{ dateStyle: "medium" }`. Pass a
* `timeZone` when the text must match between a server and a browser. Invalid dates render as `—`.
*/
function formatDate(date, locale, options = DEFAULT_DATE_OPTIONS) {
	const d = toDate(date);
	if (d === null) return "—";
	return new Intl.DateTimeFormat(locale, options).format(d);
}
/** A `Date` from a `Date` or epoch milliseconds; `null` when it is not a real instant. */
function toDate(value) {
	const d = typeof value === "number" ? new Date(value) : value;
	return Number.isFinite(d.getTime()) ? d : null;
}
/** The machine-readable form for `<time dateTime>`: ISO 8601 in UTC; `undefined` for an invalid date. */
function isoDateTime(value) {
	return toDate(value)?.toISOString();
}
/** How often a live relative time re-renders, by its distance from now. */
const RELATIVE_TICK_MS = {
	second: 1e3,
	minute: 6e4,
	hour: 36e5
};
/**
* The re-render interval for a relative time `distanceMs` away (past or future): every second
* under a minute, every minute under an hour, hourly beyond. Coarser text cannot change faster.
*/
function relativeTickMs(distanceMs) {
	const abs = Math.abs(distanceMs);
	if (abs < RELATIVE_TICK_MS.minute) return RELATIVE_TICK_MS.second;
	if (abs < RELATIVE_TICK_MS.hour) return RELATIVE_TICK_MS.minute;
	return RELATIVE_TICK_MS.hour;
}
//#endregion
export { BYTE_BASE, BYTE_UNIT_SYSTEMS, DEFAULT_DATE_OPTIONS, RELATIVE_TICK_MS, UNFORMATTABLE, formatBytes, formatDate, formatNumber, isoDateTime, relativeTickMs, scaleBytes, toDate };
