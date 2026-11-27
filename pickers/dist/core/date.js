//#region src/core/date.ts
const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAYS_IN_WEEK = 7;
const MS_PER_DAY = 864e5;
const pad = (n, width = 2) => String(n).padStart(width, "0");
/** Days in `month` (1–12) of `year`, leap years included. */
function daysInMonth(year, month) {
	return new Date(Date.UTC(year, month, 0)).getUTCDate();
}
/** Parses `YYYY-MM-DD`; `null` for anything malformed or impossible (2026-02-30). */
function parseIsoDate(value) {
	const m = value ? ISO_DATE.exec(value) : null;
	if (!m) return null;
	const year = Number(m[1]);
	const month = Number(m[2]);
	const day = Number(m[3]);
	if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
	return {
		year,
		month,
		day
	};
}
/** Formats parts as `YYYY-MM-DD`. */
function toIsoDate(d) {
	return `${pad(d.year, 4)}-${pad(d.month)}-${pad(d.day)}`;
}
/** The UTC midnight `Date` of a plain date (for Intl formatting with `timeZone: "UTC"`). */
function toUtcDate(iso) {
	const d = parseIsoDate(iso);
	if (!d) throw new Error(`pickers: not an ISO date: ${iso}`);
	return new Date(Date.UTC(d.year, d.month - 1, d.day));
}
function fromUtcDate(date) {
	return toIsoDate({
		year: date.getUTCFullYear(),
		month: date.getUTCMonth() + 1,
		day: date.getUTCDate()
	});
}
/** Today in the host's zone (the only place the host clock is read), or in `timeZone`. */
function todayIso(timeZone, now = /* @__PURE__ */ new Date()) {
	const parts = new Intl.DateTimeFormat("en-CA", {
		timeZone,
		year: "numeric",
		month: "2-digit",
		day: "2-digit"
	}).formatToParts(now);
	const get = (type) => parts.find((p) => p.type === type)?.value ?? "";
	return `${get("year")}-${get("month")}-${get("day")}`;
}
/** `iso` plus `n` days (negative goes back). */
function addDays(iso, n) {
	return fromUtcDate(new Date(toUtcDate(iso).getTime() + n * MS_PER_DAY));
}
/** `iso` plus `n` months, with the day clamped to the target month (31 Jan + 1 month = 28/29 Feb). */
function addMonths(iso, n) {
	const d = parseIsoDate(iso);
	if (!d) return iso;
	const total = d.year * 12 + (d.month - 1) + n;
	const year = Math.floor(total / 12);
	const month = total % 12 + 1;
	return toIsoDate({
		year,
		month,
		day: Math.min(d.day, daysInMonth(year, month))
	});
}
/** `iso` plus `n` years, with 29 Feb clamped to 28 Feb in a common year. */
const addYears = (iso, n) => addMonths(iso, n * 12);
/** ISO strings sort lexically, so plain string comparison orders dates. */
const compareIso = (a, b) => a < b ? -1 : a > b ? 1 : 0;
/** Whole days from `a` to `b` (positive when `b` is later). */
function daysBetween(a, b) {
	return Math.round((toUtcDate(b).getTime() - toUtcDate(a).getTime()) / MS_PER_DAY);
}
/** The day of the week of `iso` (0 = Sunday … 6 = Saturday). */
const weekdayOf = (iso) => {
	const n = toUtcDate(iso).getUTCDay();
	return n === 0 || n === 1 || n === 2 || n === 3 || n === 4 || n === 5 || n === 6 ? n : 0;
};
/** The first day of the month holding `iso`. */
const startOfMonth = (iso) => `${iso.slice(0, 7)}-01`;
/** The last day of the month holding `iso`. */
function endOfMonth(iso) {
	const d = parseIsoDate(iso);
	return d ? toIsoDate({
		...d,
		day: daysInMonth(d.year, d.month)
	}) : iso;
}
/** 1 January of the year holding `iso`. */
const startOfYear = (iso) => `${iso.slice(0, 4)}-01-01`;
/** 31 December of the year holding `iso`. */
const endOfYear = (iso) => `${iso.slice(0, 4)}-12-31`;
/** The first day of the quarter holding `iso` (1 Jan, 1 Apr, 1 Jul or 1 Oct). */
const startOfQuarter = (iso) => {
	const d = parseIsoDate(iso);
	return d ? toIsoDate({
		year: d.year,
		month: Math.floor((d.month - 1) / 3) * 3 + 1,
		day: 1
	}) : iso;
};
/** The first day of the week containing `iso`, for weeks starting on `weekStart`. */
function startOfWeek(iso, weekStart) {
	return addDays(iso, -((weekdayOf(iso) - weekStart + DAYS_IN_WEEK) % DAYS_IN_WEEK));
}
/** Clamps `iso` into `[min, max]` (either bound optional). */
function clampIso(iso, min, max) {
	if (min && iso < min) return min;
	if (max && iso > max) return max;
	return iso;
}
/**
* The locale's first day of the week. Uses `Intl.Locale#getWeekInfo` (or the
* older `weekInfo` getter) where the engine has it, else Monday except for the
* regions that start on Sunday or Saturday.
*/
function localeWeekStart(locale) {
	const tag = new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale);
	const info = readWeekInfo(tag);
	if (info !== null) return info === 7 ? 0 : weekdayFromNumber(info);
	const region = tag.maximize().region ?? "";
	if (SUNDAY_REGIONS.has(region)) return 0;
	if (SATURDAY_REGIONS.has(region)) return 6;
	return 1;
}
const SUNDAY_REGIONS = /* @__PURE__ */ new Set([
	"US",
	"CA",
	"MX",
	"BR",
	"JP",
	"KR",
	"TW",
	"HK",
	"IN",
	"IL",
	"PH",
	"ZA",
	"AU",
	"SA",
	"PE",
	"CO",
	"AR"
]);
const SATURDAY_REGIONS = /* @__PURE__ */ new Set([
	"EG",
	"AE",
	"IQ",
	"KW",
	"QA",
	"SY",
	"AF",
	"DZ",
	"BH",
	"JO",
	"LY",
	"OM",
	"SD",
	"IR"
]);
function weekdayFromNumber(n) {
	const w = (n % DAYS_IN_WEEK + DAYS_IN_WEEK) % DAYS_IN_WEEK;
	return w === 0 || w === 1 || w === 2 || w === 3 || w === 4 || w === 5 || w === 6 ? w : 1;
}
/** `Intl.Locale` week info (`getWeekInfo()` or the older `weekInfo` getter); not in every lib typing, so read structurally. */
function weekInfoOf(tag) {
	const holder = tag;
	const info = "getWeekInfo" in holder && typeof holder.getWeekInfo === "function" ? holder.getWeekInfo.call(tag) : "weekInfo" in holder ? holder.weekInfo : null;
	return typeof info === "object" && info !== null ? info : null;
}
/** The week info's first day (1 = Monday … 7 = Sunday), or null when the engine has none. */
function readWeekInfo(tag) {
	const info = weekInfoOf(tag);
	return info !== null && "firstDay" in info && typeof info.firstDay === "number" ? info.firstDay : null;
}
/** The resolved `Intl.Locale` of a tag (the host's locale for undefined), or null for a tag Intl refuses. */
function localeTag(locale) {
	try {
		return new Intl.Locale(locale ?? new Intl.DateTimeFormat().resolvedOptions().locale);
	} catch {
		return null;
	}
}
/**
* Regions whose weekend is not Saturday and Sunday, for engines without week
* info (CLDR's weekendStart / weekendEnd): Friday–Saturday across much of the
* Arab world and Israel, Friday alone in Iran and Afghanistan, Sunday alone in
* India and Uganda.
*/
const FRIDAY_SATURDAY_REGIONS = /* @__PURE__ */ new Set([
	"BH",
	"DZ",
	"EG",
	"IL",
	"IQ",
	"JO",
	"KW",
	"LY",
	"OM",
	"QA",
	"SA",
	"SD",
	"SY",
	"YE"
]);
const FRIDAY_REGIONS = /* @__PURE__ */ new Set(["AF", "IR"]);
const SUNDAY_ONLY_REGIONS = /* @__PURE__ */ new Set(["IN", "UG"]);
const SATURDAY_SUNDAY = [6, 0];
/**
* The locale's weekend days (0 = Sunday … 6 = Saturday): `Intl.Locale` week
* info's `weekend` where the engine has it, else the CLDR regions above, else
* Saturday and Sunday. A calendar tints these columns.
*/
function localeWeekendDays(locale) {
	const key = locale ?? "";
	const hit = weekendCache.get(key);
	if (hit) return hit;
	const days = readWeekendDays(locale);
	weekendCache.set(key, days);
	return days;
}
/** Weekend days per locale tag, read once each (a calendar asks every render). */
const weekendCache = /* @__PURE__ */ new Map();
function readWeekendDays(locale) {
	const tag = localeTag(locale);
	if (!tag) return SATURDAY_SUNDAY;
	const info = weekInfoOf(tag);
	if (info !== null && "weekend" in info && Array.isArray(info.weekend)) {
		const days = info.weekend.filter((d) => typeof d === "number").map((d) => d === 7 ? 0 : weekdayFromNumber(d));
		if (days.length > 0) return days;
	}
	const region = tag.maximize().region ?? "";
	if (FRIDAY_SATURDAY_REGIONS.has(region)) return [5, 6];
	if (FRIDAY_REGIONS.has(region)) return [5];
	if (SUNDAY_ONLY_REGIONS.has(region)) return [0];
	return SATURDAY_SUNDAY;
}
/**
* Regions whose first week of the year must hold at least four days (CLDR
* minDays 4: most of Europe); everywhere else the week holding 1 January is
* week 1. Engines dropped `minimalDays` from week info, so this is the source.
*/
const FOUR_DAY_FIRST_WEEK_REGIONS = /* @__PURE__ */ new Set([
	"AD",
	"AN",
	"AT",
	"AX",
	"BE",
	"BG",
	"CH",
	"CZ",
	"DE",
	"DK",
	"EE",
	"ES",
	"FI",
	"FJ",
	"FO",
	"FR",
	"GB",
	"GF",
	"GG",
	"GI",
	"GP",
	"GR",
	"HU",
	"IE",
	"IM",
	"IS",
	"IT",
	"JE",
	"LI",
	"LT",
	"LU",
	"MC",
	"MQ",
	"NL",
	"NO",
	"PL",
	"PT",
	"RE",
	"RU",
	"SE",
	"SJ",
	"SK",
	"SM",
	"VA"
]);
const ISO_MINIMAL_DAYS = 4;
/** The fewest days of a new year the locale's first week of the year must hold (week info's `minimalDays` where present). */
function localeMinimalDays(locale) {
	const key = locale ?? "";
	const hit = minimalDaysCache.get(key);
	if (hit !== void 0) return hit;
	const tag = localeTag(locale);
	const info = tag ? weekInfoOf(tag) : null;
	const days = info !== null && "minimalDays" in info && typeof info.minimalDays === "number" ? info.minimalDays : FOUR_DAY_FIRST_WEEK_REGIONS.has(tag?.maximize().region ?? "") ? ISO_MINIMAL_DAYS : 1;
	minimalDaysCache.set(key, days);
	return days;
}
/** Minimal days per locale tag, read once each. */
const minimalDaysCache = /* @__PURE__ */ new Map();
/** The 6×7 grid for the month containing `iso`, starting on `weekStart`. Always 6 rows so the popover never jumps. */
function monthGrid(iso, weekStart) {
	const first = startOfMonth(iso);
	const month = first.slice(0, 7);
	let cursor = startOfWeek(first, weekStart);
	const rows = [];
	for (let r = 0; r < 6; r++) {
		const row = [];
		for (let c = 0; c < DAYS_IN_WEEK; c++) {
			row.push({
				iso: cursor,
				day: Number(cursor.slice(8)),
				inMonth: cursor.startsWith(month)
			});
			cursor = addDays(cursor, 1);
		}
		rows.push(row);
	}
	return rows;
}
/**
* Weekday headers in grid order: a compact label for the column and the long
* name for screen readers. The compact label is the short name cut to two
* letters when it is a short Latin-style abbreviation ("Mo", "Di"), else the
* locale's narrow form, because cutting a word like Arabic "الأحد" leaves only
* the article.
*/
function weekdayLabels(locale, weekStart) {
	const shortFmt = new Intl.DateTimeFormat(locale, {
		weekday: "short",
		timeZone: "UTC"
	});
	const narrowFmt = new Intl.DateTimeFormat(locale, {
		weekday: "narrow",
		timeZone: "UTC"
	});
	const short = { format: (d) => {
		const s = shortFmt.format(d).replace(/\.$/u, "");
		return s.length <= 3 && /^\p{Script=Latin}+$/u.test(s) ? s.slice(0, 2) : s.length <= 2 ? s : narrowFmt.format(d);
	} };
	const long = new Intl.DateTimeFormat(locale, {
		weekday: "long",
		timeZone: "UTC"
	});
	return Array.from({ length: DAYS_IN_WEEK }, (_, i) => {
		const date = new Date(Date.UTC(2023, 0, 1 + (weekStart + i) % DAYS_IN_WEEK));
		return {
			short: short.format(date),
			long: long.format(date)
		};
	});
}
/** Locale month names, January first. */
function monthNames(locale, width = "long") {
	const fmt = new Intl.DateTimeFormat(locale, {
		month: width,
		timeZone: "UTC"
	});
	return Array.from({ length: 12 }, (_, i) => fmt.format(new Date(Date.UTC(2023, i, 1))));
}
/** Formats a plain date with Intl (`options` default to a medium date). */
function formatIsoDate(iso, locale, options = { dateStyle: "medium" }) {
	return parseIsoDate(iso) ? new Intl.DateTimeFormat(locale, {
		...options,
		timeZone: "UTC"
	}).format(toUtcDate(iso)) : "";
}
/** "October 2026" for a calendar caption. */
function formatMonthYear(iso, locale) {
	return formatIsoDate(iso, locale, {
		month: "long",
		year: "numeric"
	});
}
//#endregion
export { addDays, addMonths, addYears, clampIso, compareIso, daysBetween, daysInMonth, endOfMonth, endOfYear, formatIsoDate, formatMonthYear, localeMinimalDays, localeWeekStart, localeWeekendDays, monthGrid, monthNames, parseIsoDate, startOfMonth, startOfQuarter, startOfWeek, startOfYear, toIsoDate, toUtcDate, todayIso, weekdayLabels, weekdayOf };
