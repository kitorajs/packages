import { dateFormatter, numberFormatter } from "./intl.js";
import { addDays, addMonths, daysInMonth, endOfMonth, parseIsoDate, startOfMonth, startOfQuarter, startOfWeek, toIsoDate, weekdayOf } from "./date.js";
import { formatRange, previewRange, rangeClick } from "./range.js";
//#region src/core/period.ts
const ISO_MONTH = /^(\d{4})-(\d{2})$/;
const ISO_QUARTER = /^(\d{4})-Q([1-4])$/;
const ISO_YEAR = /^(\d{4})$/;
const ISO_WEEK = /^(\d{4})-W(\d{2})$/;
const MONTHS_PER_QUARTER = 3;
const MONTHS_PER_YEAR = 12;
const DAYS_IN_WEEK = 7;
/** ISO 8601 numbers weekdays Monday = 1 … Sunday = 7; its weeks belong to the year of their Thursday. */
const ISO_THURSDAY = 4;
/** 4 January is always in ISO week 1. */
const ISO_WEEK_ONE_DAY = 4;
/**
* A locale week overlaps one or two ISO weeks; its id is the ISO week holding
* its fourth day, which is the ISO week sharing most of its days (all seven for
* Monday weeks, six for Sunday weeks, five for Saturday weeks).
*/
const MAJORITY_DAY_OFFSET = 3;
const pad = (n, width = 2) => String(n).padStart(width, "0");
/** The month `iso` falls in, `YYYY-MM`. */
const toIsoMonth = (iso) => iso.slice(0, 7);
/** The year `iso` falls in, `YYYY`. */
const toIsoYear = (iso) => iso.slice(0, 4);
/** The quarter `iso` falls in, `YYYY-Qn`. */
function toIsoQuarter(iso) {
	return `${iso.slice(0, 4)}-Q${Math.floor((Number(iso.slice(5, 7)) - 1) / MONTHS_PER_QUARTER) + 1}`;
}
/** `YYYY-MM` → year and month (1–12); null when malformed. */
function parseIsoMonth(value) {
	const m = value ? ISO_MONTH.exec(value) : null;
	if (!m) return null;
	const month = Number(m[2]);
	return month >= 1 && month <= MONTHS_PER_YEAR ? {
		year: Number(m[1]),
		month
	} : null;
}
/** `YYYY-Qn` → year and quarter (1–4); null when malformed. */
function parseIsoQuarter(value) {
	const m = value ? ISO_QUARTER.exec(value) : null;
	return m ? {
		year: Number(m[1]),
		quarter: Number(m[2])
	} : null;
}
/** `YYYY` → the year; null when malformed. */
function parseIsoYear(value) {
	const m = value ? ISO_YEAR.exec(value) : null;
	return m ? Number(m[1]) : null;
}
/** ISO weekday, Monday = 1 … Sunday = 7. */
function isoWeekday(iso) {
	const d = parseIsoDate(iso);
	const n = d ? new Date(Date.UTC(d.year, d.month - 1, d.day)).getUTCDay() : 1;
	return n === 0 ? DAYS_IN_WEEK : n;
}
/** The ISO 8601 week `iso` falls in, e.g. `2026-W46` (Thursday rule: 2027-01-01 is `2026-W53`). */
function isoWeekId(iso) {
	const thursday = addDays(iso, ISO_THURSDAY - isoWeekday(iso));
	const year = Number(thursday.slice(0, 4));
	const dayOfYear = Math.round((Date.parse(thursday) - Date.UTC(year, 0, 1)) / 864e5) + 1;
	return `${pad(year, 4)}-W${pad(Math.floor((dayOfYear - 1) / DAYS_IN_WEEK) + 1)}`;
}
/** The Monday an ISO week id starts on; null when malformed or past the year's last week. */
function isoWeekStart(id) {
	const m = ISO_WEEK.exec(id);
	if (!m) return null;
	const year = Number(m[1]);
	const week = Number(m[2]);
	const jan4 = toIsoDate({
		year,
		month: 1,
		day: ISO_WEEK_ONE_DAY
	});
	const monday = addDays(addDays(jan4, 1 - isoWeekday(jan4)), (week - 1) * DAYS_IN_WEEK);
	return week >= 1 && isoWeekId(monday) === id ? monday : null;
}
/** The ISO week id of a locale week starting on `weekStart` (see {@link MAJORITY_DAY_OFFSET}). */
function localeWeekIsoId(weekStartDay) {
	return isoWeekId(addDays(weekStartDay, MAJORITY_DAY_OFFSET));
}
/** How a calendar numbers its week rows: ISO 8601 weeks, or the locale's own week-of-year. */
const WEEK_NUMBERINGS = ["iso", "locale"];
/**
* The week number of the week row starting on `weekStartDay`.
* `iso`: the ISO week sharing most of the row's days ({@link localeWeekIsoId}),
* the number `details.isoWeek` carries. `locale`: the locale's week-of-year:
* week 1 is the first row holding at least `minimalDays` days of the new year
* (1 in the US: the row with 1 January; 4 in most of Europe, which with a
* Monday start is the ISO rule).
*/
function weekNumberOf(weekStartDay, numbering, minimalDays = 1) {
	if (numbering === "iso") return Number(localeWeekIsoId(weekStartDay).slice(-2));
	const weekStart = weekdayOf(weekStartDay);
	const year = addDays(weekStartDay, DAYS_IN_WEEK - minimalDays).slice(0, 4);
	const firstWeek = startOfWeek(`${year}-01-${pad(minimalDays)}`, weekStart);
	return Math.round((Date.parse(weekStartDay) - Date.parse(firstWeek)) / (DAYS_IN_WEEK * 864e5)) + 1;
}
/** The first day of the period of `unit` containing `iso`. */
function periodStart(iso, unit, weekStart = 1) {
	switch (unit) {
		case "day": return iso;
		case "week": return startOfWeek(iso, weekStart);
		case "month": return startOfMonth(iso);
		case "quarter": return startOfQuarter(iso);
		case "year": return `${iso.slice(0, 4)}-01-01`;
	}
}
/** The last day of the period of `unit` containing `iso`. */
function periodEnd(iso, unit, weekStart = 1) {
	switch (unit) {
		case "day": return iso;
		case "week": return addDays(startOfWeek(iso, weekStart), 6);
		case "month": return endOfMonth(iso);
		case "quarter": return endOfMonth(addMonths(startOfQuarter(iso), 2));
		case "year": return `${iso.slice(0, 4)}-12-31`;
	}
}
/** The whole period of `unit` around `iso`, as a complete day range. */
function periodRangeOf(iso, unit, weekStart = 1) {
	return {
		start: periodStart(iso, unit, weekStart),
		end: periodEnd(iso, unit, weekStart)
	};
}
/** `iso` moved by `n` periods of `unit` (months clamp the day: 31 Jan + 1 month = 28/29 Feb). */
function addPeriods(iso, unit, n) {
	switch (unit) {
		case "day": return addDays(iso, n);
		case "week": return addDays(iso, n * DAYS_IN_WEEK);
		case "month": return addMonths(iso, n);
		case "quarter": return addMonths(iso, n * MONTHS_PER_QUARTER);
		case "year": return addMonths(iso, n * MONTHS_PER_YEAR);
	}
}
/** The value string of the month, quarter or year containing `iso`. */
function periodKey(iso, unit) {
	if (unit === "month") return toIsoMonth(iso);
	return unit === "quarter" ? toIsoQuarter(iso) : toIsoYear(iso);
}
/** The day bounds of a month, quarter or year value; null when the string is not one. */
function periodKeyRange(key, unit) {
	if (unit === "month") {
		const m = parseIsoMonth(key);
		return m ? {
			start: toIsoDate({
				...m,
				day: 1
			}),
			end: toIsoDate({
				...m,
				day: daysInMonth(m.year, m.month)
			})
		} : null;
	}
	if (unit === "quarter") {
		const q = parseIsoQuarter(key);
		if (!q) return null;
		return periodRangeOf(toIsoDate({
			year: q.year,
			month: (q.quarter - 1) * MONTHS_PER_QUARTER + 1,
			day: 1
		}), "quarter");
	}
	const y = parseIsoYear(key);
	return y === null ? null : periodRangeOf(toIsoDate({
		year: y,
		month: 1,
		day: 1
	}), "year");
}
/**
* The range after clicking the period of `unit` around `iso`: the first click
* (or a click after a complete range) starts at that period, the second ends at
* the other one's last day, in either order. For `day` this is `rangeClick`.
*/
function periodRangeClick(range, iso, unit, weekStart = 1) {
	const clicked = periodStart(iso, unit, weekStart);
	if (!range.start || range.end) return {
		start: clicked,
		end: null
	};
	const ordered = rangeClick({
		start: periodStart(range.start, unit, weekStart),
		end: null
	}, clicked);
	return {
		start: ordered.start,
		end: ordered.end ? periodEnd(ordered.end, unit, weekStart) : null
	};
}
/** The range to draw while hovering `hover` between the two clicks, snapped to whole periods. */
function previewPeriodRange(range, hover, unit, weekStart = 1) {
	const preview = previewRange(range, hover ? periodStart(hover, unit, weekStart) : null);
	return preview.end && preview !== range ? {
		start: preview.start,
		end: periodEnd(preview.end, unit, weekStart)
	} : preview;
}
/** Whole periods of `unit` in a complete range (ends included); 0 when incomplete. */
function periodCount(range, unit, weekStart = 1) {
	if (!range.start || !range.end) return 0;
	let n = 0;
	for (let p = periodStart(range.start, unit, weekStart); p <= range.end; p = addPeriods(p, unit, 1)) n++;
	return n;
}
/** Default English quarter label; the picker passes the `pickers` catalog's instead. */
const QUARTER_LABEL = "Q{quarter} {year}";
/** A month (`November 2026`), quarter (`Q4 2026`) or year (`2026`) value for display, through Intl. */
function formatPeriodKey(key, unit, locale, quarterLabel = QUARTER_LABEL) {
	const range = periodKeyRange(key, unit);
	if (!range?.start) return "";
	const year = numberFormatter(locale, { useGrouping: false }).format(Number(key.slice(0, 4)));
	if (unit === "year") return year;
	if (unit === "quarter") return quarterLabel.replace("{quarter}", key.slice(-1)).replace("{year}", year);
	return dateFormatter(locale, {
		month: "long",
		year: "numeric",
		timeZone: "UTC"
	}).format(/* @__PURE__ */ new Date(`${range.start}T00:00:00Z`));
}
/**
* A day range of whole periods for display: days and weeks through Intl's range
* formatter (`16 – 22 Nov 2026`), months, quarters and years by their names
* (`January 2026 – March 2026`, `Q1 2026 – Q2 2026`); a single period shows once.
*/
function formatPeriodRange(range, unit, locale, quarterLabel = QUARTER_LABEL) {
	if (!range.start) return "";
	if (unit === "day" || unit === "week") return formatRange(range, locale);
	const first = formatPeriodKey(periodKey(range.start, unit), unit, locale, quarterLabel);
	if (!range.end) return `${first} –`;
	const last = formatPeriodKey(periodKey(range.end, unit), unit, locale, quarterLabel);
	return first === last ? first : `${first} – ${last}`;
}
//#endregion
export { QUARTER_LABEL, WEEK_NUMBERINGS, addPeriods, formatPeriodKey, formatPeriodRange, isoWeekId, isoWeekStart, localeWeekIsoId, parseIsoMonth, parseIsoQuarter, parseIsoYear, periodCount, periodEnd, periodKey, periodKeyRange, periodRangeClick, periodRangeOf, periodStart, previewPeriodRange, toIsoMonth, toIsoQuarter, toIsoYear, weekNumberOf };
