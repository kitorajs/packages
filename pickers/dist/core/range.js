import { dateFormatter } from "./intl.js";
import { addDays, addMonths, compareIso, endOfMonth, endOfYear, startOfMonth, startOfQuarter, startOfWeek, startOfYear } from "./date.js";
//#region src/core/range.ts
/** A range with neither end picked, the value of an empty range picker. */
const EMPTY_RANGE = {
	start: null,
	end: null
};
/**
* The range after clicking `iso`. First click (or a click after a complete
* range) starts a new one; the second click ends it, swapping when it lands
* before the start, so the user can pick the two days in either order.
*/
function rangeClick(range, iso) {
	if (!range.start || range.end) return {
		start: iso,
		end: null
	};
	return compareIso(iso, range.start) < 0 ? {
		start: iso,
		end: range.start
	} : {
		start: range.start,
		end: iso
	};
}
/** The range to draw while the pointer hovers `hover` between the two clicks. */
function previewRange(range, hover) {
	if (!range.start || range.end || !hover) return range;
	return compareIso(hover, range.start) < 0 ? {
		start: hover,
		end: range.start
	} : {
		start: range.start,
		end: hover
	};
}
/** True when `iso` lies within a complete range (ends included). */
function inRange(range, iso) {
	return !!range.start && !!range.end && iso >= range.start && iso <= range.end;
}
/** Days in a complete range, ends included; 0 when incomplete. */
function rangeLength(range) {
	if (!range.start || !range.end) return 0;
	return Math.round((Date.parse(range.end) - Date.parse(range.start)) / 864e5) + 1;
}
/** True when any day of the range is disabled, so a range cannot span a blocked day. */
function rangeCrossesDisabled(range, isDisabled) {
	if (!range.start || !range.end) return false;
	for (let d = range.start; d <= range.end; d = addDays(d, 1)) if (isDisabled(d)) return true;
	return false;
}
/** The usual analytics presets. Pass your own list to the picker to change or translate them. */
const DEFAULT_RANGE_PRESETS = [
	{
		id: "today",
		label: "Today",
		resolve: ({ today }) => ({
			start: today,
			end: today
		})
	},
	{
		id: "yesterday",
		label: "Yesterday",
		resolve: ({ today }) => ({
			start: addDays(today, -1),
			end: addDays(today, -1)
		})
	},
	{
		id: "last-7",
		label: "Last 7 days",
		resolve: ({ today }) => ({
			start: addDays(today, -6),
			end: today
		})
	},
	{
		id: "last-30",
		label: "Last 30 days",
		resolve: ({ today }) => ({
			start: addDays(today, -29),
			end: today
		})
	},
	{
		id: "this-week",
		label: "This week",
		resolve: ({ today, weekStart }) => ({
			start: startOfWeek(today, weekStart),
			end: addDays(startOfWeek(today, weekStart), 6)
		})
	},
	{
		id: "this-month",
		label: "This month",
		resolve: ({ today }) => ({
			start: startOfMonth(today),
			end: endOfMonth(today)
		})
	},
	{
		id: "last-month",
		label: "Last month",
		resolve: ({ today }) => ({
			start: startOfMonth(addMonths(today, -1)),
			end: endOfMonth(addMonths(today, -1))
		})
	},
	{
		id: "this-quarter",
		label: "This quarter",
		resolve: ({ today }) => ({
			start: startOfQuarter(today),
			end: addDays(startOfQuarter(addMonths(startOfQuarter(today), 3)), -1)
		})
	},
	{
		id: "year-to-date",
		label: "Year to date",
		resolve: ({ today }) => ({
			start: startOfYear(today),
			end: today
		})
	},
	{
		id: "last-year",
		label: "Last year",
		resolve: ({ today }) => ({
			start: startOfYear(addMonths(today, -12)),
			end: endOfYear(addMonths(today, -12))
		})
	}
];
/** The preset whose range equals `range` today, so the list can mark it; null when none does. */
function matchPreset(range, presets, ctx) {
	if (!range.start || !range.end) return null;
	return presets.find((p) => {
		const r = p.resolve(ctx);
		return r.start === range.start && r.end === range.end;
	}) ?? null;
}
/**
* `Intl.DateTimeFormat#formatRange` with plain spaces: engines disagree on the spaces around the range dash (ICU 78 in
* Node writes thin spaces, U+2009, where Chrome writes plain ones), so the same range would read differently on a server
* and in a browser, and a server-rendered page would not hydrate. Thin and narrow no-break spaces become plain ones.
*/
function formatDateRange(format, start, end) {
	return format.formatRange(start, end).replace(/[\u2009\u202f]/g, " ");
}
/** "15 – 21 Oct 2026" with Intl's range formatter (shares the common parts). */
function formatRange(range, locale, options = { dateStyle: "medium" }) {
	if (!range.start) return "";
	const fmt = dateFormatter(locale, {
		...options,
		timeZone: "UTC"
	});
	const a = /* @__PURE__ */ new Date(`${range.start}T00:00:00Z`);
	if (!range.end) return `${fmt.format(a)} –`;
	return formatDateRange(fmt, a, /* @__PURE__ */ new Date(`${range.end}T00:00:00Z`));
}
/** Days the second click may not land on, given the first click and the length bounds. */
function lengthBlocked(draft, iso, minDays, maxDays) {
	if (!draft.start || draft.end) return false;
	const span = Math.abs(Math.round((Date.parse(iso) - Date.parse(draft.start)) / 864e5)) + 1;
	return minDays !== void 0 && span < minDays && iso !== draft.start || maxDays !== void 0 && span > maxDays;
}
const DAYS_PER_WEEK = 7;
const MONTHS_PER_QUARTER = 3;
const MONTHS_PER_YEAR = 12;
/** A day as a one-day range (the single-day presets). */
const oneDay = (iso) => ({
	start: iso,
	end: iso
});
const weekOf = (iso, weekStart) => ({
	start: startOfWeek(iso, weekStart),
	end: addDays(startOfWeek(iso, weekStart), 6)
});
const monthOf = (iso) => ({
	start: startOfMonth(iso),
	end: endOfMonth(iso)
});
const quarterOf = (iso) => ({
	start: startOfQuarter(iso),
	end: endOfMonth(addMonths(startOfQuarter(iso), 2))
});
const yearOf = (iso) => ({
	start: startOfYear(iso),
	end: endOfYear(iso)
});
/** Single-day presets: today, yesterday, tomorrow, a week from today. */
const DAY_PRESETS = [
	{
		id: "today",
		label: "Today",
		resolve: ({ today }) => oneDay(today)
	},
	{
		id: "yesterday",
		label: "Yesterday",
		resolve: ({ today }) => oneDay(addDays(today, -1))
	},
	{
		id: "tomorrow",
		label: "Tomorrow",
		resolve: ({ today }) => oneDay(addDays(today, 1))
	},
	{
		id: "in-a-week",
		label: "In a week",
		resolve: ({ today }) => oneDay(addDays(today, DAYS_PER_WEEK))
	}
];
/** Week presets (the locale's week): this, last and next week. */
const WEEK_PRESETS = [
	{
		id: "this-week",
		label: "This week",
		resolve: ({ today, weekStart }) => weekOf(today, weekStart)
	},
	{
		id: "last-week",
		label: "Last week",
		resolve: ({ today, weekStart }) => weekOf(addDays(today, -7), weekStart)
	},
	{
		id: "next-week",
		label: "Next week",
		resolve: ({ today, weekStart }) => weekOf(addDays(today, DAYS_PER_WEEK), weekStart)
	}
];
/** Week-range presets: the last 4 and 12 whole weeks up to this one. */
const WEEK_RANGE_PRESETS = [
	{
		id: "this-week",
		label: "This week",
		resolve: ({ today, weekStart }) => weekOf(today, weekStart)
	},
	{
		id: "last-4-weeks",
		label: "Last 4 weeks",
		resolve: ({ today, weekStart }) => ({
			start: weekOf(addDays(today, -21), weekStart).start,
			end: weekOf(today, weekStart).end
		})
	},
	{
		id: "last-12-weeks",
		label: "Last 12 weeks",
		resolve: ({ today, weekStart }) => ({
			start: weekOf(addDays(today, -77), weekStart).start,
			end: weekOf(today, weekStart).end
		})
	}
];
/** Month presets: this, last and next month. */
const MONTH_PRESETS = [
	{
		id: "this-month",
		label: "This month",
		resolve: ({ today }) => monthOf(today)
	},
	{
		id: "last-month",
		label: "Last month",
		resolve: ({ today }) => monthOf(addMonths(today, -1))
	},
	{
		id: "next-month",
		label: "Next month",
		resolve: ({ today }) => monthOf(addMonths(today, 1))
	}
];
/** Month-range presets: the last 3, 6 and 12 whole months up to this one, and the year so far. */
const MONTH_RANGE_PRESETS = [
	{
		id: "last-3-months",
		label: "Last 3 months",
		resolve: ({ today }) => ({
			start: startOfMonth(addMonths(today, -2)),
			end: endOfMonth(today)
		})
	},
	{
		id: "last-6-months",
		label: "Last 6 months",
		resolve: ({ today }) => ({
			start: startOfMonth(addMonths(today, -5)),
			end: endOfMonth(today)
		})
	},
	{
		id: "last-12-months",
		label: "Last 12 months",
		resolve: ({ today }) => ({
			start: startOfMonth(addMonths(today, -11)),
			end: endOfMonth(today)
		})
	},
	{
		id: "year-to-date",
		label: "Year to date",
		resolve: ({ today }) => ({
			start: startOfYear(today),
			end: endOfMonth(today)
		})
	}
];
/** Quarter presets: this, last and next quarter. */
const QUARTER_PRESETS = [
	{
		id: "this-quarter",
		label: "This quarter",
		resolve: ({ today }) => quarterOf(today)
	},
	{
		id: "last-quarter",
		label: "Last quarter",
		resolve: ({ today }) => quarterOf(addMonths(today, -3))
	},
	{
		id: "next-quarter",
		label: "Next quarter",
		resolve: ({ today }) => quarterOf(addMonths(today, MONTHS_PER_QUARTER))
	}
];
/** Quarter-range presets: the last 4 quarters up to this one, and this year's quarters. */
const QUARTER_RANGE_PRESETS = [
	{
		id: "last-4-quarters",
		label: "Last 4 quarters",
		resolve: ({ today }) => ({
			start: quarterOf(addMonths(today, -9)).start,
			end: quarterOf(today).end
		})
	},
	{
		id: "this-year",
		label: "This year",
		resolve: ({ today }) => yearOf(today)
	},
	{
		id: "last-year",
		label: "Last year",
		resolve: ({ today }) => yearOf(addMonths(today, -12))
	}
];
/** Year presets: this, last and next year. */
const YEAR_PRESETS = [
	{
		id: "this-year",
		label: "This year",
		resolve: ({ today }) => yearOf(today)
	},
	{
		id: "last-year",
		label: "Last year",
		resolve: ({ today }) => yearOf(addMonths(today, -12))
	},
	{
		id: "next-year",
		label: "Next year",
		resolve: ({ today }) => yearOf(addMonths(today, MONTHS_PER_YEAR))
	}
];
/** Year-range presets: the last 3 and 5 years up to this one. */
const YEAR_RANGE_PRESETS = [{
	id: "last-3-years",
	label: "Last 3 years",
	resolve: ({ today }) => ({
		start: startOfYear(addMonths(today, -24)),
		end: endOfYear(today)
	})
}, {
	id: "last-5-years",
	label: "Last 5 years",
	resolve: ({ today }) => ({
		start: startOfYear(addMonths(today, -48)),
		end: endOfYear(today)
	})
}];
/** The default preset list per mode: pass `presets={presetsForMode(mode)}`, or your own list, to a picker. */
const PRESETS_BY_MODE = {
	single: DAY_PRESETS,
	multiple: DAY_PRESETS,
	range: DEFAULT_RANGE_PRESETS,
	week: WEEK_PRESETS,
	"week-range": WEEK_RANGE_PRESETS,
	month: MONTH_PRESETS,
	"month-range": MONTH_RANGE_PRESETS,
	quarter: QUARTER_PRESETS,
	"quarter-range": QUARTER_RANGE_PRESETS,
	year: YEAR_PRESETS,
	"year-range": YEAR_RANGE_PRESETS
};
/** The default presets for a mode. */
const presetsForMode = (mode) => PRESETS_BY_MODE[mode];
/** True when a value is a rolling range (any `{ start, end }` that names a preset). */
function isRolling(value) {
	return typeof value === "object" && value !== null && "preset" in value && typeof value.preset === "string" && "start" in value && "end" in value;
}
/** The preset id a value names, if it is a rolling range. */
const rollingPresetId = (value) => isRolling(value) ? value.preset : void 0;
/** A rolling range's days today: its preset resolved against `ctx`, or its stored ends when no preset in the list has its id. */
function resolveRolling(value, presets, ctx) {
	const preset = presets.find((p) => p.id === value.preset);
	return preset ? preset.resolve(ctx) : {
		start: value.start,
		end: value.end
	};
}
/** A preset picked today, as a rolling day range. */
function rollingRange(preset, ctx) {
	const r = preset.resolve(ctx);
	return {
		preset: preset.id,
		start: r.start,
		end: r.end
	};
}
/** What a range is compared against: the same length right before it, or the same dates a year earlier. */
const COMPARE_KINDS = ["previous-period", "previous-year"];
/** Whole months from `start`'s month to `end`'s month, both counted. */
const monthSpan = (start, end) => (Number(end.slice(0, 4)) - Number(start.slice(0, 4))) * MONTHS_PER_YEAR + Number(end.slice(5, 7)) - Number(start.slice(5, 7)) + 1;
/**
* The range right before `range` with the same length ("compare to previous
* period"). In days (the default; weeks are whole days too): Nov 1–30 → Oct
* 2–31, as analytics tools count it. In months, quarters or years the range
* covers whole months and moves by as many: Sep–Nov → Jun–Aug, Q4 → Q3. Empty
* for an incomplete or open-ended range.
*/
function previousPeriod(range, unit = "day") {
	if (!range.start || !range.end) return EMPTY_RANGE;
	if (unit === "day" || unit === "week") {
		const days = rangeLength(range);
		return {
			start: addDays(range.start, -days),
			end: addDays(range.start, -1)
		};
	}
	const first = startOfMonth(range.start);
	const months = monthSpan(range.start, range.end);
	return {
		start: addMonths(first, -months),
		end: endOfMonth(addMonths(first, -1))
	};
}
/**
* The same range a year earlier ("compare to previous year"): the same dates
* (29 Feb falls back to 28 Feb); whole months, quarters and years stay whole
* (Feb 2024 → Feb 2023, ending on the 28th); a week range moves back 52 weeks so
* it starts on the same weekday. Empty for an incomplete or open-ended range.
*/
function previousYear(range, unit = "day") {
	if (!range.start || !range.end) return EMPTY_RANGE;
	if (unit === "day") return {
		start: addMonths(range.start, -12),
		end: addMonths(range.end, -12)
	};
	if (unit === "week") return {
		start: addDays(range.start, -364),
		end: addDays(range.end, -364)
	};
	return {
		start: addMonths(startOfMonth(range.start), -12),
		end: endOfMonth(addMonths(startOfMonth(range.end), -12))
	};
}
/** The compare range of `range` for `kind`, counted in `unit` (see `previousPeriod` / `previousYear`). */
function compareRange(range, kind, unit = "day") {
	return kind === "previous-year" ? previousYear(range, unit) : previousPeriod(range, unit);
}
/** What a range's length counts: days (both ends, a weekend is 2) or nights (a stay from Fri to Sun is 2). */
const LENGTH_UNITS = ["days", "nights"];
/** A complete range's length in `unit`: days counts both ends, nights one fewer; 0 when incomplete. */
function rangeLengthIn(range, unit) {
	const days = rangeLength(range);
	return unit === "nights" ? Math.max(0, days - 1) : days;
}
/** A length bound in `unit` as the inclusive day count `lengthBlocked` reads (n nights span n + 1 days). */
const lengthInDays = (length, unit) => length === void 0 ? void 0 : unit === "nights" ? length + 1 : length;
/** True when a range has exactly one end ("from 1 Jan", "until 31 Mar"): an `openEnded` picker's value. */
const isOpenRange = (range) => range.start === null !== (range.end === null);
/** True when `iso` lies within a range whose missing end is unbounded (a complete range as `inRange`). */
function inOpenRange(range, iso) {
	if (!range.start && !range.end) return false;
	return (range.start === null || iso >= range.start) && (range.end === null || iso <= range.end);
}
/**
* The range with one end moved to `iso` (a drag of that end, or Shift+arrow
* on it). Moving an end past the other swaps them, so the range stays in
* order; the result says which end `iso` became, so a drag keeps holding it.
*/
function moveRangeEnd(range, end, iso) {
	const other = end === "start" ? range.end : range.start;
	if (other === null) return {
		range: end === "start" ? {
			start: iso,
			end: null
		} : {
			start: null,
			end: iso
		},
		end
	};
	if (end === "start") return iso <= other ? {
		range: {
			start: iso,
			end: other
		},
		end: "start"
	} : {
		range: {
			start: other,
			end: iso
		},
		end: "end"
	};
	return iso >= other ? {
		range: {
			start: other,
			end: iso
		},
		end: "end"
	} : {
		range: {
			start: iso,
			end: other
		},
		end: "start"
	};
}
//#endregion
export { COMPARE_KINDS, DAY_PRESETS, DEFAULT_RANGE_PRESETS, EMPTY_RANGE, LENGTH_UNITS, MONTH_PRESETS, MONTH_RANGE_PRESETS, PRESETS_BY_MODE, QUARTER_PRESETS, QUARTER_RANGE_PRESETS, WEEK_PRESETS, WEEK_RANGE_PRESETS, YEAR_PRESETS, YEAR_RANGE_PRESETS, compareRange, formatDateRange, formatRange, inOpenRange, inRange, isOpenRange, isRolling, lengthBlocked, lengthInDays, matchPreset, moveRangeEnd, presetsForMode, previewRange, previousPeriod, previousYear, rangeClick, rangeCrossesDisabled, rangeLength, rangeLengthIn, resolveRolling, rollingPresetId, rollingRange };
