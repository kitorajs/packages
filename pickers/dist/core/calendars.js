import { dateFormatter } from "./intl.js";
import { addDays, addMonths, addYears, endOfMonth, endOfYear, monthGrid, startOfMonth, startOfWeek, startOfYear } from "./date.js";
//#region src/core/calendars.ts
/** The calendar systems a calendar can be drawn in (the Intl ids). */
const CALENDAR_IDS = [
	"gregory",
	"persian",
	"islamic-umalqura",
	"buddhist",
	"japanese",
	"hebrew"
];
/** The systems whose months and years are the Gregorian ones (only their names differ). */
const GREGORIAN_MONTH_IDS = /* @__PURE__ */ new Set([
	"gregory",
	"buddhist",
	"japanese"
]);
/** Whether `value` is one of the supported `CALENDAR_IDS`. */
const isCalendarId = (value) => value !== null && value !== void 0 && CALENDAR_IDS.some((id) => id === value);
/** Which calendars the engine formats in, asked once each. */
const engineCalendars = /* @__PURE__ */ new Map();
/** True when the engine can format in `id` (every evergreen engine has all six; a trimmed ICU may not). */
function engineHas(id) {
	if (id === "gregory") return true;
	const known = engineCalendars.get(id);
	if (known !== void 0) return known;
	let has;
	try {
		has = new Intl.DateTimeFormat(`en-u-ca-${id}`).resolvedOptions().calendar === id;
	} catch {
		has = false;
	}
	engineCalendars.set(id, has);
	return has;
}
/** The `-u-ca-` extension of each locale tag seen (a calendar renders every frame). */
const localeCalendars = /* @__PURE__ */ new Map();
function calendarOfLocale(locale) {
	if (localeCalendars.has(locale)) return localeCalendars.get(locale);
	let calendar;
	try {
		calendar = new Intl.Locale(locale).calendar;
	} catch {
		calendar = void 0;
	}
	localeCalendars.set(locale, calendar);
	return calendar;
}
/**
* The calendar a picker draws: the `calendar` option, else the locale's
* `-u-ca-` extension, else Gregorian. An id this module does not draw (or the
* engine cannot format) falls back to Gregorian.
*/
function resolveCalendarId(calendar, locale) {
	const wanted = calendar ?? (locale ? calendarOfLocale(locale) : void 0);
	return isCalendarId(wanted) && engineHas(wanted) ? wanted : "gregory";
}
/** Cache of calendar-pinned locale tags (`fa-IR` + gregory → `fa-IR-u-ca-gregory`). */
const pinnedLocales = /* @__PURE__ */ new Map();
/**
* `locale` with `calendar` pinned as its `-u-ca-` extension, so every Intl label
* made with it is in that calendar. Returned unchanged (even `undefined`) when
* the locale already formats in that calendar, so the usual en-US + Gregorian
* case formats exactly as before.
*/
function calendarLocale(locale, calendar) {
	const key = `${locale ?? ""}|${calendar}`;
	if (pinnedLocales.has(key)) return pinnedLocales.get(key);
	const resolved = dateFormatter(locale).resolvedOptions();
	const pinned = resolved.calendar === calendar ? locale : new Intl.Locale(locale ?? resolved.locale, { calendar }).toString();
	pinnedLocales.set(key, pinned);
	return pinned;
}
/** Field reads are cached per calendar; a grid asks for 42 days per month per render. */
const FIELD_CACHE_LIMIT = 8e3;
const fieldCaches = /* @__PURE__ */ new Map();
const fieldFormats = /* @__PURE__ */ new Map();
/** The engine's fields for `iso` in `calendar` (read from `formatToParts`, Latin digits, English month identities). */
function calendarFields(iso, calendar) {
	let cache = fieldCaches.get(calendar);
	if (!cache) {
		cache = /* @__PURE__ */ new Map();
		fieldCaches.set(calendar, cache);
	}
	const hit = cache.get(iso);
	if (hit) return hit;
	let fmt = fieldFormats.get(calendar);
	if (!fmt) {
		fmt = new Intl.DateTimeFormat(`en-u-ca-${calendar}-nu-latn`, {
			timeZone: "UTC",
			era: "short",
			year: "numeric",
			month: "numeric",
			day: "numeric"
		});
		fieldFormats.set(calendar, fmt);
	}
	const parts = fmt.formatToParts(/* @__PURE__ */ new Date(`${iso}T00:00:00Z`));
	const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
	const fields = {
		era: get("era"),
		year: Number(get("year")),
		month: get("month"),
		day: Number(get("day"))
	};
	if (cache.size >= FIELD_CACHE_LIMIT) cache.clear();
	cache.set(iso, fields);
	return fields;
}
const MONTHS_PER_YEAR = 12;
const pad = (n, width = 2) => String(n).padStart(width, "0");
/** The plain Gregorian system: the date core's own functions, so a Gregorian calendar behaves exactly as before. */
function gregorianSystem(id) {
	return {
		id,
		gregorianMonths: true,
		day: (iso) => Number(iso.slice(8, 10)),
		yearNumber: (iso) => Number(iso.slice(0, 4)),
		monthStart: startOfMonth,
		monthEnd: endOfMonth,
		addMonths,
		addYears,
		yearStart: startOfYear,
		yearEnd: endOfYear,
		monthsOfYear: (iso) => Array.from({ length: MONTHS_PER_YEAR }, (_, i) => `${iso.slice(0, 4)}-${pad(i + 1)}-01`),
		monthKey: (iso) => iso.slice(0, 7),
		yearKey: (iso) => iso.slice(0, 4)
	};
}
/** Months in these calendars run 29 to 31 days: the next month's day 1 is searched for in this window. */
const SHORTEST_MONTH = 29;
/** Average days per calendar year, for the first jump of `addYears` (corrected by reading the fields after). */
const MEAN_YEAR_DAYS = {
	persian: 365.2422,
	"islamic-umalqura": 354.367,
	hebrew: 365.2468
};
const DEFAULT_MEAN_YEAR_DAYS = 365.2425;
/** A Hebrew leap year splits Adar into Adar I and Adar II: a month's name without the numeral finds its partner. */
const MONTH_NUMERAL = / I{1,2}$/u;
/** A system whose months come from the engine's day fields (persian, islamic-umalqura, hebrew). */
function intlSystem(id) {
	const fields = (iso) => calendarFields(iso, id);
	const monthStart = (iso) => addDays(iso, 1 - fields(iso).day);
	const monthLength = (start) => {
		for (let n = SHORTEST_MONTH; n <= 32; n++) if (fields(addDays(start, n)).day === 1) return n;
		return 30;
	};
	const monthEnd = (iso) => {
		const start = monthStart(iso);
		return addDays(start, monthLength(start) - 1);
	};
	const nextMonth = (start) => addDays(start, monthLength(start));
	const prevMonth = (start) => monthStart(addDays(start, -1));
	const yearOf = (iso) => `${fields(iso).era}|${fields(iso).year}`;
	const yearStart = (iso) => {
		let start = monthStart(iso);
		const year = yearOf(start);
		for (let prev = prevMonth(start); yearOf(prev) === year; prev = prevMonth(prev)) start = prev;
		return start;
	};
	const monthsOfYear = (iso) => {
		const first = yearStart(iso);
		const year = yearOf(first);
		const out = [];
		for (let m = first; yearOf(m) === year; m = nextMonth(m)) out.push(m);
		return out;
	};
	const clampDay = (start, day) => addDays(start, Math.min(day, monthLength(start)) - 1);
	const addMonths = (iso, n) => {
		const day = fields(iso).day;
		let start = monthStart(iso);
		for (let i = 0; i < Math.abs(n); i++) start = n > 0 ? nextMonth(start) : prevMonth(start);
		return clampDay(start, day);
	};
	const addYears = (iso, n) => {
		if (n === 0) return iso;
		const { year, month, day } = fields(iso);
		const target = year + n;
		let probe = addDays(iso, Math.round(n * (MEAN_YEAR_DAYS[id] ?? DEFAULT_MEAN_YEAR_DAYS)));
		while (fields(probe).year < target) probe = addDays(yearStart(probe), 403);
		while (fields(probe).year > target) probe = addDays(yearStart(probe), -1);
		const months = monthsOfYear(probe);
		const bare = month.replace(MONTH_NUMERAL, "");
		const same = months.find((m) => fields(m).month === month) ?? months.toReversed().find((m) => fields(m).month.replace(MONTH_NUMERAL, "") === bare);
		return clampDay(same ?? months[0] ?? probe, day);
	};
	const ordinal = (iso) => monthsOfYear(iso).indexOf(monthStart(iso)) + 1;
	return {
		id,
		gregorianMonths: false,
		day: (iso) => fields(iso).day,
		yearNumber: (iso) => fields(iso).year,
		monthStart,
		monthEnd,
		addMonths,
		addYears,
		yearStart,
		yearEnd: (iso) => addDays(nextMonth(monthsOfYear(iso).at(-1) ?? monthStart(iso)), -1),
		monthsOfYear,
		monthKey: (iso) => `${id}:${pad(fields(iso).year, 4)}-${pad(ordinal(iso))}`,
		yearKey: (iso) => `${id}:${pad(fields(iso).year, 4)}`
	};
}
const systems = /* @__PURE__ */ new Map();
/** The system for a calendar id (cached; the Gregorian one is the date core itself). */
function calendarSystem(id = "gregory") {
	const hit = systems.get(id);
	if (hit) return hit;
	const made = GREGORIAN_MONTH_IDS.has(id) ? gregorianSystem(id) : intlSystem(id);
	systems.set(id, made);
	return made;
}
/** The Gregorian system, the default everywhere a calendar is not given. */
const GREGORIAN = calendarSystem("gregory");
const DAYS_IN_WEEK = 7;
const GRID_ROWS = 6;
/**
* The 6×7 grid of the calendar month containing `iso`, starting on
* `weekStart`: every cell's `day` is its day in that calendar, and `inMonth`
* marks the calendar month's own days. The Gregorian grid is `monthGrid` itself.
*/
function calendarMonthGrid(system, iso, weekStart) {
	if (system.gregorianMonths) return monthGrid(iso, weekStart);
	const first = system.monthStart(iso);
	const last = system.monthEnd(first);
	let cursor = startOfWeek(first, weekStart);
	const rows = [];
	for (let r = 0; r < GRID_ROWS; r++) {
		const row = [];
		for (let c = 0; c < DAYS_IN_WEEK; c++) {
			row.push({
				iso: cursor,
				day: system.day(cursor),
				inMonth: cursor >= first && cursor <= last
			});
			cursor = addDays(cursor, 1);
		}
		rows.push(row);
	}
	return rows;
}
/** `count` consecutive calendar months from the one containing `first` (their first days). */
function calendarMonthsFrom(system, first, count) {
	const out = [];
	let month = system.monthStart(first);
	for (let i = 0; i < count; i++) {
		out.push(month);
		month = addDays(system.monthEnd(month), 1);
	}
	return out;
}
/** How many calendar months from the one containing `a` to the one containing `b` (0 for the same month, negative when `b` is earlier). */
function calendarMonthsBetween(system, a, b) {
	const from = system.monthStart(a);
	const to = system.monthStart(b);
	if (system.gregorianMonths) return (Number(to.slice(0, 4)) - Number(from.slice(0, 4))) * MONTHS_PER_YEAR + Number(to.slice(5, 7)) - Number(from.slice(5, 7));
	const sign = to >= from ? 1 : -1;
	let n = 0;
	for (let m = from; m !== to; m = sign > 0 ? addDays(system.monthEnd(m), 1) : system.monthStart(addDays(m, -1))) n += sign;
	return n;
}
/** The year page of the years view: `size` calendar years from a multiple of `size`, as their first days. */
function calendarYearPage(system, iso, size) {
	const year = system.yearNumber(iso);
	const first = Math.floor(year / size) * size;
	return Array.from({ length: size }, (_, i) => system.yearStart(system.addYears(iso, first + i - year)));
}
/** Gregorian months the given calendar months touch (any day in each), for loaders keyed by Gregorian month. */
function gregorianMonthsCovering(system, months) {
	if (system.gregorianMonths) return [...months];
	const out = /* @__PURE__ */ new Set();
	for (const m of months) {
		out.add(`${m.slice(0, 7)}-01`);
		out.add(`${system.monthEnd(m).slice(0, 7)}-01`);
	}
	return [...out];
}
/** A month's name in `locale` (already pinned to the calendar with `calendarLocale`). */
function formatCalendarMonth(iso, locale, width = "long") {
	return dateFormatter(locale, {
		month: width,
		timeZone: "UTC"
	}).format(/* @__PURE__ */ new Date(`${iso}T00:00:00Z`));
}
/** A year's name in `locale` (pinned to the calendar): `1405`, `2569 BE`, `Reiwa 1` / `令和元年`. */
function formatCalendarYear(iso, locale) {
	return dateFormatter(locale, {
		year: "numeric",
		timeZone: "UTC"
	}).format(/* @__PURE__ */ new Date(`${iso}T00:00:00Z`));
}
//#endregion
export { CALENDAR_IDS, GREGORIAN, calendarFields, calendarLocale, calendarMonthGrid, calendarMonthsBetween, calendarMonthsFrom, calendarSystem, calendarYearPage, formatCalendarMonth, formatCalendarYear, gregorianMonthsCovering, isCalendarId, resolveCalendarId };
