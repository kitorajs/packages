import { dateFormatter } from "./intl.js";
import { addDays, daysInMonth, parseIsoDate, startOfWeek, toIsoDate } from "./date.js";
import { parseIsoTime, toIsoTime } from "./time.js";
import { isoWeekId, isoWeekStart, localeWeekIsoId } from "./period.js";
//#region src/core/segments.ts
/** The parts a segmented date or time field can show, largest first, with the AM/PM `dayPeriod` last. */
const SEGMENT_KINDS = [
	"year",
	"quarter",
	"month",
	"week",
	"day",
	"hour",
	"minute",
	"second",
	"dayPeriod"
];
/** The precision a shape edits to. */
const precisionOf = (shape) => shape.precision ?? (shape.seconds ? "second" : "minute");
/** Quarters in a year, the quarter segment's top. */
const QUARTERS_PER_YEAR = 4;
/** ISO weeks run to 52 or 53. */
const MAX_ISO_WEEK = 53;
/** A week's ISO id belongs to the week holding its fourth day (see `localeWeekIsoId`). */
const MAJORITY_DAY_OFFSET = 3;
const isSegmentKind = (s) => SEGMENT_KINDS.some((k) => k === s);
/**
* The locale's field layout, read from `Intl.DateTimeFormat#formatToParts` on a
* sample date so order and separators match how the locale writes dates.
*/
function fieldLayout(locale, shape) {
	const unit = shape.unit ?? "day";
	if (shape.date && unit !== "day") return periodLayout(locale, unit, shape.quarterLabel ?? "Q{quarter} {year}");
	const opts = { timeZone: "UTC" };
	const precision = precisionOf(shape);
	if (shape.date) Object.assign(opts, {
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	});
	if (shape.time) Object.assign(opts, {
		hour: "2-digit",
		minute: precision === "hour" ? void 0 : "2-digit",
		second: precision === "second" ? "2-digit" : void 0,
		hour12: shape.hour12
	});
	const parts = dateFormatter(locale, opts).formatToParts(new Date(Date.UTC(2026, 9, 15, 14, 30, 45)));
	const out = [];
	for (const p of parts) if (isSegmentKind(p.type)) out.push({
		type: "segment",
		kind: p.type
	});
	else if (p.type === "literal") {
		const text = p.value.replace(/\s*(at|à|um|alle|a las)\s*/u, ", ");
		const last = out.at(-1);
		if (last?.type === "literal") out[out.length - 1] = {
			type: "literal",
			text: last.text + text
		};
		else out.push({
			type: "literal",
			text
		});
	}
	return out;
}
/** A period field's layout: `2026-W46`, the locale's month order, the quarter template, a year. */
function periodLayout(locale, unit, quarterLabel) {
	const seg = (kind) => ({
		type: "segment",
		kind
	});
	if (unit === "year") return [seg("year")];
	if (unit === "week") return [
		seg("year"),
		{
			type: "literal",
			text: "-W"
		},
		seg("week")
	];
	if (unit === "quarter") return quarterLabel.split(/(\{quarter\}|\{year\})/u).flatMap((piece) => piece === "{quarter}" ? [seg("quarter")] : piece === "{year}" ? [seg("year")] : piece ? [{
		type: "literal",
		text: piece
	}] : []);
	return dateFormatter(locale, {
		year: "numeric",
		month: "2-digit",
		timeZone: "UTC"
	}).formatToParts(new Date(Date.UTC(2026, 9, 15))).flatMap((p) => p.type === "year" || p.type === "month" ? [seg(p.type)] : p.type === "literal" ? [{
		type: "literal",
		text: p.value
	}] : []);
}
/** True when the layout has a day-period segment (a 12-hour clock). */
const layoutIs12Hour = (layout) => layout.some((p) => p.type === "segment" && p.kind === "dayPeriod");
/** Inclusive bounds of a segment given the others (the day's max depends on month and year). */
function segmentBounds(kind, values, hour12) {
	switch (kind) {
		case "year": return {
			min: 1,
			max: 9999
		};
		case "quarter": return {
			min: 1,
			max: QUARTERS_PER_YEAR
		};
		case "week": return {
			min: 1,
			max: values.year ? isoWeeksIn(values.year) : MAX_ISO_WEEK
		};
		case "month": return {
			min: 1,
			max: 12
		};
		case "day": return {
			min: 1,
			max: values.month ? daysInMonth(values.year ?? 2e3, values.month) : 31
		};
		case "hour": return hour12 ? {
			min: 1,
			max: 12
		} : {
			min: 0,
			max: 23
		};
		case "minute":
		case "second": return {
			min: 0,
			max: 59
		};
		case "dayPeriod": return {
			min: 0,
			max: 1
		};
	}
}
/** ISO weeks in a week-numbering year (52 or 53): 28 December is always in the last. */
const isoWeeksIn = (year) => Number(isoWeekId(toIsoDate({
	year,
	month: 12,
	day: 28
})).slice(-2));
/** Digits a segment holds when full (the year takes four, the quarter and the day period one, the rest two). */
const segmentWidth = (kind) => kind === "year" ? 4 : kind === "dayPeriod" || kind === "quarter" ? 1 : 2;
/**
* Types one digit into a segment. Digits accumulate in `buffer`; focus moves
* on as soon as no further digit could keep the value in bounds (typing "4"
* into a month is April and moves on, "1" waits for a possible "0"–"2"). A
* digit that would overflow starts over from that digit.
*/
function typeDigit(kind, buffer, digit, bounds) {
	const width = segmentWidth(kind);
	let next = buffer + digit;
	if (next.length > width || Number(next) > bounds.max) next = digit;
	const value = Number(next);
	const full = next.length >= width || value * 10 > bounds.max;
	if (value < bounds.min && !full) return {
		value: bounds.min,
		buffer: next,
		advance: false
	};
	return {
		value: Math.max(bounds.min, value),
		buffer: full ? "" : next,
		advance: full
	};
}
/** Steps a segment by `delta`, wrapping within its bounds; an empty segment starts from `fallback`. */
function stepSegment(value, delta, bounds, fallback) {
	if (value === void 0) return Math.min(bounds.max, Math.max(bounds.min, fallback));
	const span = bounds.max - bounds.min + 1;
	return ((value - bounds.min + delta) % span + span) % span + bounds.min;
}
/** The placeholder shown in an empty segment. */
function segmentPlaceholder(kind) {
	switch (kind) {
		case "year": return "yyyy";
		case "quarter": return "q";
		case "week": return "ww";
		case "month": return "mm";
		case "day": return "dd";
		case "hour":
		case "minute":
		case "second": return "––";
		case "dayPeriod": return "AM";
	}
}
/** The text a filled segment shows: zero-padded numbers, the locale's AM/PM. */
function segmentText(kind, value, locale) {
	if (kind === "dayPeriod") return dayPeriodLabels(locale)[value === 1 ? 1 : 0];
	return String(value).padStart(segmentWidth(kind), "0");
}
/** The locale's AM and PM labels. */
function dayPeriodLabels(locale) {
	const fmt = dateFormatter(locale, {
		hour: "numeric",
		hour12: true,
		timeZone: "UTC"
	});
	const label = (h) => fmt.formatToParts(new Date(Date.UTC(2e3, 0, 1, h))).find((p) => p.type === "dayPeriod")?.value ?? (h < 12 ? "AM" : "PM");
	return [label(9), label(21)];
}
/** Splits a date and/or time value into segment values (a period field reads its period from the first day). */
function valuesFrom(date, time, hour12, field = {}) {
	const out = {};
	const d = parseIsoDate(date);
	const unit = field.unit ?? "day";
	if (d && date && unit === "week") {
		const id = localeWeekIsoId(startOfWeek(date, field.weekStart ?? 1));
		Object.assign(out, {
			year: Number(id.slice(0, 4)),
			week: Number(id.slice(-2))
		});
	} else if (d && unit === "quarter") Object.assign(out, {
		year: d.year,
		quarter: Math.floor((d.month - 1) / 3) + 1
	});
	else if (d && unit === "month") Object.assign(out, {
		year: d.year,
		month: d.month
	});
	else if (d && unit === "year") out.year = d.year;
	else if (d) Object.assign(out, {
		year: d.year,
		month: d.month,
		day: d.day
	});
	const t = parseIsoTime(time);
	if (t) {
		const hour = hour12 ? t.hour % 12 || 12 : t.hour;
		Object.assign(out, {
			hour,
			minute: t.minute,
			second: t.second
		});
		if (hour12) out.dayPeriod = t.hour >= 12 ? 1 : 0;
	}
	return out;
}
/** The segments a layout needs filled before it has a value. */
const requiredKinds = (layout) => layout.flatMap((p) => p.type === "segment" ? [p.kind] : []);
/** The date segments → the day (or the period's first day) they name; null when not a real date. */
function dateFromValues(kinds, values, weekStart) {
	const { year, month, day, week, quarter } = values;
	if (!kinds.includes("year") || year === void 0) return null;
	const valid = (iso) => parseIsoDate(iso) ? iso : null;
	if (kinds.includes("week")) {
		if (week === void 0) return null;
		const monday = isoWeekStart(`${String(year).padStart(4, "0")}-W${String(week).padStart(2, "0")}`);
		return monday ? startOfWeek(addDays(monday, MAJORITY_DAY_OFFSET), weekStart) : null;
	}
	if (kinds.includes("quarter")) return quarter === void 0 ? null : valid(toIsoDate({
		year,
		month: (quarter - 1) * 3 + 1,
		day: 1
	}));
	if (!kinds.includes("month")) return valid(toIsoDate({
		year,
		month: 1,
		day: 1
	}));
	if (month === void 0) return null;
	if (!kinds.includes("day")) return valid(toIsoDate({
		year,
		month,
		day: 1
	}));
	return day === void 0 ? null : valid(toIsoDate({
		year,
		month,
		day
	}));
}
/** Segment values → `{ date, time }` once every required segment holds a valid value; nulls otherwise. */
function valuesTo(layout, values, weekStart = 1) {
	const kinds = requiredKinds(layout);
	if (!kinds.every((k) => values[k] !== void 0)) return {
		date: null,
		time: null,
		complete: false
	};
	const date = dateFromValues(kinds, values, weekStart);
	let time = null;
	if (kinds.includes("hour") && values.hour !== void 0) {
		let hour = values.hour;
		if (kinds.includes("dayPeriod")) hour = hour % 12 + (values.dayPeriod === 1 ? 12 : 0);
		time = toIsoTime({
			hour,
			minute: values.minute ?? 0,
			second: values.second ?? 0
		}, kinds.includes("second"));
	}
	return {
		date,
		time,
		complete: true
	};
}
//#endregion
export { SEGMENT_KINDS, dayPeriodLabels, fieldLayout, layoutIs12Hour, segmentBounds, segmentPlaceholder, segmentText, stepSegment, typeDigit, valuesFrom, valuesTo };
