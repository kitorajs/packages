import { addDays, daysInMonth, formatIsoDate, monthNames, parseIsoDate, startOfWeek, toIsoDate, toUtcDate } from "./date.js";
import { formatIsoTime, parseIsoTime, toIsoTime } from "./time.js";
import { addPeriods, formatPeriodKey, isoWeekId, isoWeekStart, localeWeekIsoId, periodEnd, periodKey, periodStart } from "./period.js";
import { periodBlocked } from "./rules.js";
//#region src/core/parse.ts
/**
* The grammar's English words, by `pickers` catalog key. Each value lists the
* accepted words separated by `|`; the weekday and month keys list seven and
* twelve groups separated by `|`, each group's spellings separated by spaces
* (Sunday first, January first). Translate them in a locale bundle like any key.
*/
const PARSE_WORDS = {
	/** A lone `t` is "today" too: the text field's T key, typed and previewed. */
	parseToday: "today|now|t",
	parseTomorrow: "tomorrow|tmrw|tmr",
	parseYesterday: "yesterday",
	parseNext: "next|coming",
	parseLast: "last|previous|prev|past",
	parseThis: "this|current",
	parseIn: "in|within",
	parseAgo: "ago|before",
	parseFromNow: "from now|later|after",
	/** Open-ended ranges (`openEnded`): the words before a start with no end ("from 1 jan") and an end with no start ("until 31 mar"). A trailing or leading dash does the same ("1 jan –", "– 31 mar"). */
	parseOpenFrom: "from|since|starting",
	parseOpenUntil: "until|till|through|thru|up to",
	/** Words that join a range's two ends (` - ` and `–` always do). */
	parseRangeJoin: "to|until|till|through|thru",
	/** Leading words of a range ("from 1 dec to 5 dec"), dropped. */
	parseRangeStart: "from|between",
	/** Words with no meaning of their own ("the 15th of december"), dropped. */
	parseFiller: "the|of|on",
	/** Introduces a time without am/pm ("tomorrow at 9"). */
	parseAt: "at|@",
	parseNoon: "noon|midday",
	parseMidnight: "midnight",
	parseAm: "am|a.m.|a",
	parsePm: "pm|p.m.|p",
	/** Spoken "one" before a unit ("in a week"). */
	parseOne: "a|an|one",
	parseUnitDay: "day|days|d",
	parseUnitWeek: "week|weeks|wk|wks|w",
	parseUnitMonth: "month|months|mo|mos",
	parseUnitQuarter: "quarter|quarters|qtr|qtrs",
	parseUnitYear: "year|years|yr|yrs|y",
	/** Before a week number (`w46`, `week 46 2026`). */
	parseWeekPrefix: "w|week|wk|cw",
	/** Before a quarter number (`q3`). */
	parseQuarterPrefix: "q",
	/** Suffixes after a day number ("15th"), dropped. */
	parseOrdinal: "st|nd|rd|th",
	parseWeekdays: "sunday sun|monday mon|tuesday tue tues|wednesday wed weds|thursday thu thur thurs|friday fri|saturday sat",
	parseMonths: "january jan|february feb|march mar|april apr|may|june jun|july jul|august aug|september sep sept|october oct|november nov|december dec"
};
/** Why a typed or parsed value was refused, or committed but breaks a rule. Each has a `pickers` catalog message. */
const DATE_FIELD_ERRORS = [
	"invalid",
	"incomplete",
	"wrong-kind",
	"out-of-range",
	"disabled",
	"skipped-time",
	"repeated-time"
];
const PERIOD_UNITS_BY_KEY = {
	parseUnitDay: "day",
	parseUnitWeek: "week",
	parseUnitMonth: "month",
	parseUnitQuarter: "quarter",
	parseUnitYear: "year"
};
const DAYS_IN_WEEK = 7;
const MONTHS_IN_YEAR = 12;
const NOON_HOUR = 12;
const HOURS_HALF_DAY = 12;
/** Two-digit years land within this many years after today's year, else in the century before. */
const TWO_DIGIT_YEAR_WINDOW = 50;
const CENTURY = 100;
/** Coarser units contain finer ones: a year range can stand for a month range, not the other way round. */
const UNIT_RANK = {
	day: 0,
	week: 1,
	month: 2,
	quarter: 3,
	year: 4
};
/** Unicode digit zeros mapped to ASCII (Arabic-Indic, extended Arabic-Indic, Devanagari, Bengali, Thai, full width). */
const DIGIT_ZEROS = [
	1632,
	1776,
	2406,
	2534,
	3664,
	65296
];
const BIDI_MARKS = /[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/gu;
const WIDE_SPACES = /[\u00a0\u202f\u2009\u2007]/gu;
/** The typographic minus (U+2212) reads as a hyphen-minus ("−3 days"). */
const MINUS_SIGN = /\u2212/gu;
/** Lower-cases and drops abbreviation dots, so "Dez." and "dez" are one word. */
const normWord = (w, locale) => w.trim().toLocaleLowerCase(locale).replace(/\.$/u, "");
const words = (list, locale) => list.split("|").map((w) => normWord(w, locale)).filter(Boolean);
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
/** A regex alternation, longest first so `sept` wins over `sep`. */
const alt = (list) => [...new Set(list)].toSorted((a, b) => b.length - a.length).map(escape).join("|");
function namedGroups(list, values, extra, locale) {
	const out = /* @__PURE__ */ new Map();
	list.split("|").forEach((group, i) => {
		const value = values[i];
		if (value === void 0) return;
		for (const w of group.split(/\s+/u)) if (w.trim()) out.set(normWord(w, locale), value);
	});
	extra.forEach((names, i) => {
		const value = values[i];
		if (value === void 0) return;
		for (const n of names) if (n && !out.has(n)) out.set(n, value);
	});
	return out;
}
const WEEKDAYS = [
	0,
	1,
	2,
	3,
	4,
	5,
	6
];
const MONTHS = Array.from({ length: MONTHS_IN_YEAR }, (_, i) => i + 1);
/** Text as the grammar compares it: no bidi marks, plain spaces, lower case, no dot after a letter ("p. m." → "p m"). */
const normPhraseWord = (w, locale) => w.replace(BIDI_MARKS, "").replace(WIDE_SPACES, " ").toLocaleLowerCase(locale).replace(/(\p{L})\./gu, "$1").replace(/\s+/gu, " ").trim();
/**
* The locale's own clock words, normalized: its day periods on a 12-hour clock ("a. m." / "p. m.", "오전" / "오후",
* "上午" / "下午"), what it writes between hour, minute and second, and after the seconds.
*/
function intlClockWords(locale) {
	const am = /* @__PURE__ */ new Set();
	const pm = /* @__PURE__ */ new Set();
	const separators = /* @__PURE__ */ new Set();
	const suffixes = /* @__PURE__ */ new Set();
	const literalAfter = (parts, type) => {
		const i = parts.findIndex((p) => p.type === type);
		const next = parts[i + 1];
		return i >= 0 && next?.type === "literal" ? normPhraseWord(next.value, locale) : "";
	};
	for (const hourCycle of [
		"h11",
		"h12",
		"h23"
	]) {
		const clock = new Intl.DateTimeFormat(locale, {
			hour: "numeric",
			minute: "2-digit",
			second: "2-digit",
			hourCycle,
			timeZone: "UTC"
		});
		for (let hour = 0; hour < 24; hour++) {
			const parts = clock.formatToParts(new Date(Date.UTC(2e3, 0, 1, hour, 30, 15)));
			const period = normPhraseWord(parts.find((p) => p.type === "dayPeriod")?.value ?? "", locale);
			if (period) (hour < HOURS_HALF_DAY ? am : pm).add(period);
			for (const sep of [literalAfter(parts, "hour"), literalAfter(parts, "minute")]) if (sep) separators.add(sep);
			const second = parts.findIndex((p) => p.type === "second");
			const after = parts[second + 1];
			if (after?.type === "literal" && parts[second + 2]?.type !== "dayPeriod") {
				const suffix = normPhraseWord(after.value, locale);
				if (suffix) suffixes.add(suffix);
			}
		}
	}
	return {
		am: [...am],
		pm: [...pm],
		separators: [...separators],
		suffixes: [...suffixes]
	};
}
/** The locale's weekday names (long and short), Sunday first, normalized. */
function intlWeekdays(locale) {
	const long = new Intl.DateTimeFormat(locale, {
		weekday: "long",
		timeZone: "UTC"
	});
	const short = new Intl.DateTimeFormat(locale, {
		weekday: "short",
		timeZone: "UTC"
	});
	return WEEKDAYS.map((d) => [long, short].map((f) => normWord(f.format(new Date(Date.UTC(2023, 0, 1 + d))), locale)));
}
const cache = /* @__PURE__ */ new WeakMap();
function vocabulary(w, locale) {
	const key = locale ?? "";
	const byLocale = cache.get(w) ?? /* @__PURE__ */ new Map();
	cache.set(w, byLocale);
	const hit = byLocale.get(key);
	if (hit) return hit;
	const units = /* @__PURE__ */ new Map();
	for (const [k, unit] of Object.entries(PERIOD_UNITS_BY_KEY)) for (const word of words(w[k], locale)) units.set(word, unit);
	const longMonths = monthNames(locale, "long").map((m) => normWord(m, locale));
	const shortMonths = monthNames(locale, "short").map((m) => normWord(m, locale));
	const weekdays = namedGroups(w.parseWeekdays, WEEKDAYS, intlWeekdays(locale), locale);
	const clock = intlClockWords(locale);
	const months = namedGroups(w.parseMonths, MONTHS, MONTHS.map((_, i) => [longMonths[i] ?? "", shortMonths[i] ?? ""]), locale);
	const v = {
		today: words(w.parseToday, locale),
		tomorrow: words(w.parseTomorrow, locale),
		yesterday: words(w.parseYesterday, locale),
		next: alt(words(w.parseNext, locale)),
		last: alt(words(w.parseLast, locale)),
		this: alt(words(w.parseThis, locale)),
		in: alt(words(w.parseIn, locale)),
		ago: alt(words(w.parseAgo, locale)),
		fromNow: alt(words(w.parseFromNow, locale)),
		join: alt(words(w.parseRangeJoin, locale)),
		openFrom: alt(words(w.parseOpenFrom, locale)),
		openUntil: alt(words(w.parseOpenUntil, locale)),
		rangeStart: alt(words(w.parseRangeStart, locale)),
		filler: words(w.parseFiller, locale),
		at: alt(words(w.parseAt, locale)),
		noon: words(w.parseNoon, locale),
		midnight: words(w.parseMidnight, locale),
		am: alt([...words(w.parseAm, locale).map((s) => normPhraseWord(s, locale)), ...clock.am]),
		pm: alt([...words(w.parsePm, locale).map((s) => normPhraseWord(s, locale)), ...clock.pm]),
		timeSep: alt([":", ...clock.separators]),
		timeSuffix: alt(clock.suffixes),
		one: words(w.parseOne, locale),
		unit: alt(units.keys()),
		units,
		weekPrefix: alt(words(w.parseWeekPrefix, locale)),
		quarterPrefix: alt(words(w.parseQuarterPrefix, locale)),
		ordinal: alt(words(w.parseOrdinal, locale)),
		weekday: alt(weekdays.keys()),
		weekdays,
		month: alt(months.keys()),
		months
	};
	byLocale.set(key, v);
	return v;
}
/** Any Unicode decimal digit → its ASCII digit (the zeros above; others are left alone). */
function asciiDigits(s) {
	return s.replace(/\p{Nd}/gu, (ch) => {
		const cp = ch.codePointAt(0) ?? 0;
		const zero = DIGIT_ZEROS.find((z) => cp >= z && cp <= z + 9);
		return zero === void 0 ? ch : String(cp - zero);
	});
}
/** Lower case, ASCII digits, single spaces, no bidi marks, no abbreviation dots, no ordinal suffixes, no filler words. */
function normalize(text, v, locale) {
	let s = asciiDigits(text.replace(BIDI_MARKS, "").replace(WIDE_SPACES, " ").replace(MINUS_SIGN, "-")).toLocaleLowerCase(locale);
	s = s.replace(/(\p{L})\./gu, "$1").replace(/,/gu, " ");
	if (v.ordinal) s = s.replace(new RegExp(`(\\d)(?:${v.ordinal})(?![\\p{L}])`, "gu"), "$1");
	s = s.replace(/(\d{1,2})\.\s+(?=\p{L})/gu, "$1 ");
	s = s.replace(/\s+/gu, " ").trim();
	if (v.filler.length > 0) s = s.split(" ").filter((t) => !v.filler.includes(t)).join(" ");
	return s;
}
/** The locale's numeric date order, read from Intl (en-US MDY, en-GB and de-DE DMY, ja YMD). */
function numericDateOrder(locale) {
	const order = new Intl.DateTimeFormat(locale, {
		year: "numeric",
		month: "2-digit",
		day: "2-digit",
		timeZone: "UTC"
	}).formatToParts(new Date(Date.UTC(2026, 10, 15))).flatMap((p) => p.type === "year" ? ["Y"] : p.type === "month" ? ["M"] : p.type === "day" ? ["D"] : []).join("");
	return order === "DMY" || order === "YMD" ? order : "MDY";
}
const num = (s) => s === void 0 ? NaN : Number(s);
/** A year as written: four digits as is, two digits within the window around today, `'26` likewise. */
function fullYear(raw, today) {
	const digits = raw.replace(/^'/u, "");
	const n = Number(digits);
	if (digits.length > 2) return n;
	const base = Math.floor(today / CENTURY) * CENTURY + n;
	return base > today + TWO_DIGIT_YEAR_WINDOW ? base - CENTURY : base;
}
const dateOf = (year, month, day) => {
	if (!Number.isInteger(year) || !Number.isInteger(month) || !Number.isInteger(day) || year < 1 || year > 9999) return null;
	const iso = toIsoDate({
		year,
		month,
		day
	});
	return parseIsoDate(iso) ? iso : null;
};
const day = (date, yearGiven) => date ? {
	kind: "date",
	date,
	yearGiven
} : null;
const period = (unit, start, yearGiven) => start ? {
	kind: "period",
	unit,
	start,
	yearGiven
} : null;
/**
* A time: `3pm`, `3:30 pm`, `15:00`, `15:00:30`, `noon`, `midnight`, with the locale's own day-period words before or
* after the number (`오후 3:30`, `3:30 p. m.`) and its own separator (`15.30` in Finnish); a bare hour only when `bare`
* (after "at").
*/
function readTime(s, env, bare) {
	if (env.v.noon.includes(s)) return toIsoTime({
		hour: NOON_HOUR,
		minute: 0,
		second: 0
	});
	if (env.v.midnight.includes(s)) return toIsoTime({
		hour: 0,
		minute: 0,
		second: 0
	});
	const ampm = env.v.am && env.v.pm ? `(${env.v.am}|${env.v.pm})` : "()";
	const sep = `\\s*(?:${env.v.timeSep})\\s*`;
	const suffix = env.v.timeSuffix ? `(?:\\s*(?:${env.v.timeSuffix}))?` : "";
	const m = new RegExp(`^(?:${ampm}\\s*)?(\\d{1,2})(?:${sep}(\\d{2}))?(?:${sep}(\\d{2})${suffix})?\\s*${ampm}?$`, "u").exec(s);
	if (!m) return null;
	if (m[1] && m[5]) return null;
	const hasColon = m[3] !== void 0;
	const period = m[1] || m[5];
	if (!hasColon && !period && !bare) return null;
	let hour = num(m[2]);
	const minute = m[3] === void 0 ? 0 : num(m[3]);
	const second = m[4] === void 0 ? 0 : num(m[4]);
	if (period) {
		if (hour > HOURS_HALF_DAY) return null;
		const pm = new RegExp(`^(?:${env.v.pm})$`, "u").test(period);
		hour = hour % HOURS_HALF_DAY + (pm ? HOURS_HALF_DAY : 0);
	}
	const iso = toIsoTime({
		hour,
		minute,
		second
	}, m[4] !== void 0);
	return parseIsoTime(iso) ? iso : null;
}
/** The first weekday `wd` on or after (`strict`: after) `from`. */
function weekdayAfter(from, wd, strict) {
	const diff = (wd - toUtcDate(from).getUTCDay() + DAYS_IN_WEEK) % DAYS_IN_WEEK;
	return addDays(from, diff === 0 && strict ? DAYS_IN_WEEK : diff);
}
/** The last weekday `wd` strictly before `from`. */
function weekdayBefore(from, wd) {
	const diff = (toUtcDate(from).getUTCDay() - wd + DAYS_IN_WEEK) % DAYS_IN_WEEK;
	return addDays(from, -(diff === 0 ? DAYS_IN_WEEK : diff));
}
/** The locale week whose ISO id is `year`-W`week` (the week sharing most days with it), by its first day. */
function localeWeekOf(year, week, weekStart) {
	const monday = isoWeekStart(`${String(year).padStart(4, "0")}-W${String(week).padStart(2, "0")}`);
	return monday ? startOfWeek(addDays(monday, 3), weekStart) : null;
}
/** A day without its time: formats first, then natural language when on. */
function readDay(s, env) {
	const { v, year, today, ctx } = env;
	let m;
	if (m = /^(\d{4})-(\d{1,2})-(\d{1,2})$/u.exec(s)) return day(dateOf(num(m[1]), num(m[2]), num(m[3])), true);
	if (m = /^(\d{4})-?w(\d{1,2})$/u.exec(s)) return period("week", localeWeekOf(num(m[1]), num(m[2]), ctx.weekStart), true);
	if (v.weekPrefix && (m = new RegExp(`^(?:${v.weekPrefix})\\s*(\\d{1,2})(?:\\s+(\\d{4}))?$`, "u").exec(s))) return period("week", localeWeekOf(m[2] ? num(m[2]) : year, num(m[1]), ctx.weekStart), m[2] !== void 0);
	if (m = /^(\d{4})-(\d{1,2})$/u.exec(s)) return period("month", dateOf(num(m[1]), num(m[2]), 1), true);
	if (m = /^(\d{4})$/u.exec(s)) return period("year", dateOf(num(m[1]), 1, 1), true);
	const q = v.quarterPrefix;
	if (q && (m = new RegExp(`^(\\d{4})[-\\s]?(?:${q})([1-4])$`, "u").exec(s))) return period("quarter", dateOf(num(m[1]), (num(m[2]) - 1) * 3 + 1, 1), true);
	if (q && (m = new RegExp(`^(?:${q})([1-4])(?:[-\\s]?(\\d{4}|'\\d{2}))?$`, "u").exec(s))) return period("quarter", dateOf(m[2] ? fullYear(m[2], year) : year, (num(m[1]) - 1) * 3 + 1, 1), m[2] !== void 0);
	if (m = /^(\d{1,4})([./-])(\d{1,2})(?:\2(\d{1,4}))?\.?$/u.exec(s)) {
		const [a, b, c] = [
			m[1] ?? "",
			m[3] ?? "",
			m[4]
		];
		if (a.length === 4) return c === void 0 ? null : day(dateOf(num(a), num(b), num(c)), true);
		for (const order of env.orders) {
			const parts = order === "YMD" ? c === void 0 ? {
				M: a,
				D: b
			} : {
				Y: a,
				M: b,
				D: c
			} : order === "DMY" ? {
				D: a,
				M: b,
				Y: c
			} : {
				M: a,
				D: b,
				Y: c
			};
			const date = dateOf(parts.Y === void 0 ? year : fullYear(parts.Y, year), num(parts.M), num(parts.D));
			if (date) return day(date, parts.Y !== void 0);
		}
		return null;
	}
	const mo = v.month;
	if (mo) {
		const wd = v.weekday ? `(?:(?:${v.weekday})\\s+)?` : "";
		if (m = new RegExp(`^${wd}(\\d{1,2})\\s*(${mo})(?:\\s+(\\d{4}|'\\d{2}))?$`, "u").exec(s)) return day(dateOf(m[3] ? fullYear(m[3], year) : year, v.months.get(m[2] ?? "") ?? 0, num(m[1])), m[3] !== void 0);
		if (m = new RegExp(`^${wd}(${mo})\\s*(\\d{1,2})(?:\\s+(\\d{4}|'\\d{2}))?$`, "u").exec(s)) return day(dateOf(m[3] ? fullYear(m[3], year) : year, v.months.get(m[1] ?? "") ?? 0, num(m[2])), m[3] !== void 0);
		if (m = new RegExp(`^(${mo})(?:\\s+(\\d{4}|'\\d{2}))?$`, "u").exec(s)) return period("month", dateOf(m[2] ? fullYear(m[2], year) : year, v.months.get(m[1] ?? "") ?? 0, 1), m[2] !== void 0);
	}
	if (!env.nl) return null;
	if (v.today.includes(s)) return day(today, false);
	if (v.tomorrow.includes(s)) return day(addDays(today, 1), false);
	if (v.yesterday.includes(s)) return day(addDays(today, -1), false);
	if (m = /^(\d{1,2})$/u.exec(s)) return day(dateOf(year, Number(today.slice(5, 7)), num(m[1])), false);
	if (v.weekday && (m = new RegExp(`^(?:(${v.next}|${v.last}|${v.this})\\s+)?(${v.weekday})$`, "u").exec(s))) {
		const wd = v.weekdays.get(m[2] ?? "");
		if (wd === void 0) return null;
		const which = m[1];
		if (which === void 0) return day(weekdayAfter(today, wd, false), false);
		if (matches(which, v.next)) return day(weekdayAfter(today, wd, true), false);
		if (matches(which, v.last)) return day(weekdayBefore(today, wd), false);
		return day(addDays(startOfWeek(today, ctx.weekStart), (wd - ctx.weekStart + DAYS_IN_WEEK) % DAYS_IN_WEEK), false);
	}
	const count = `(\\d+|${alt(v.one)})`;
	const unitOf = (u) => v.units.get(u ?? "");
	const countOf = (c) => v.one.includes(c ?? "") ? 1 : num(c);
	if (v.unit) {
		if (m = new RegExp(`^(${v.last}|${v.next})\\s+(\\d+)\\s*(${v.unit})$`, "u").exec(s)) {
			const unit = unitOf(m[3]);
			const n = num(m[2]);
			if (!unit || n < 1) return null;
			return matches(m[1] ?? "", v.last) ? {
				kind: "range",
				start: addDays(addPeriods(today, unit, -n), 1),
				end: today,
				unit: "day"
			} : {
				kind: "range",
				start: today,
				end: addDays(addPeriods(today, unit, n), -1),
				unit: "day"
			};
		}
		if (m = new RegExp(`^(${v.next}|${v.last}|${v.this})\\s+(${v.unit})$`, "u").exec(s)) {
			const unit = unitOf(m[2]);
			if (!unit) return null;
			const delta = matches(m[1] ?? "", v.next) ? 1 : matches(m[1] ?? "", v.last) ? -1 : 0;
			const at = addPeriods(today, unit, delta);
			return unit === "day" ? day(at, false) : period(unit, periodStart(at, unit, ctx.weekStart), false);
		}
		const offset = (sign, c, u) => {
			const unit = u === void 0 ? "day" : unitOf(u);
			return unit ? day(addPeriods(today, unit, sign * countOf(c)), false) : null;
		};
		if (m = new RegExp(`^(?:(?:${v.in})\\s+|\\+\\s*)${count}\\s*(${v.unit})?$`, "u").exec(s)) return offset(1, m[1], m[2]);
		if (m = new RegExp(`^-\\s*${count}\\s*(${v.unit})?$`, "u").exec(s)) return offset(-1, m[1], m[2]);
		if (m = new RegExp(`^${count}\\s*(${v.unit})\\s+(${v.ago}|${v.fromNow})$`, "u").exec(s)) return offset(matches(m[3] ?? "", v.ago) ? -1 : 1, m[1], m[2]);
	}
	return null;
}
const matches = (word, alternation) => alternation !== "" && new RegExp(`^(?:${alternation})$`, "u").test(word);
/** A phrase: a day with an optional time before or after it, or a time alone (today, natural language only). */
function readSingle(s, env) {
	const direct = readDay(s, env);
	if (direct) return direct;
	const iso = /^(\d{4}-\d{2}-\d{2})[t ](\d{2}:\d{2}(?::\d{2})?)(?:\.\d+)?(?:z|[+-]\d{2}:?\d{2})?(?:\[[^\]]+\])?$/u.exec(s);
	if (iso) {
		const date = parseIsoDate(iso[1]) ? iso[1] ?? null : null;
		const time = parseIsoTime(iso[2]) ? iso[2] : void 0;
		return date && time ? {
			kind: "date",
			date,
			time,
			yearGiven: true
		} : null;
	}
	const at = env.v.at;
	const tokens = s.split(" ");
	for (let i = tokens.length - 1; i >= 1; i--) {
		const head = tokens.slice(0, i);
		const tail = tokens.slice(i).join(" ");
		const hasAt = head.length > 1 && at !== "" && matches(head.at(-1) ?? "", at);
		const time = readTime(tail, env, hasAt);
		if (!time) continue;
		const rest = readDay((hasAt ? head.slice(0, -1) : head).join(" "), env);
		if (rest?.kind === "date") return {
			...rest,
			time
		};
	}
	for (let i = 1; i < tokens.length; i++) {
		const time = readTime(tokens.slice(0, i).join(" "), env, false);
		if (!time) continue;
		const rest = readDay(tokens.slice(i).join(" "), env);
		if (rest?.kind === "date") return {
			...rest,
			time
		};
	}
	if (env.nl) {
		const bare = at !== "" ? new RegExp(`^(?:${at})\\s+(.+)$`, "u").exec(s) : null;
		const time = readTime(bare ? bare[1] ?? "" : s, env, bare !== null);
		if (time) return {
			kind: "date",
			date: env.today,
			time,
			yearGiven: false
		};
	}
	return null;
}
const startOf = (p) => p.kind === "date" ? p.date : p.start;
const endOf = (p, weekStart) => p.kind === "date" ? p.date : p.kind === "period" ? periodEnd(p.start, p.unit, weekStart) : p.end;
const unitOfSingle = (p) => p.kind === "date" ? "day" : p.unit;
const timeOf = (p) => p.kind === "date" ? p.time : void 0;
/** `iso` moved to `year`, the day clamped (29 Feb in a common year is the 28th). */
function withYear(iso, year) {
	const month = Number(iso.slice(5, 7));
	return toIsoDate({
		year,
		month,
		day: Math.min(Number(iso.slice(8, 10)), daysInMonth(year, month))
	});
}
/** A range from two phrases: the end lends the start its year, and the ends come out in order. */
function joinRange(left, right, env) {
	const ws = env.ctx.weekStart;
	let first = left;
	if (left.kind !== "range" && !left.yearGiven && right.kind !== "range" && right.yearGiven) {
		const year = Number(startOf(right).slice(0, 4));
		first = left.kind === "date" ? {
			...left,
			date: withYear(left.date, year)
		} : {
			...left,
			start: withYear(left.start, year)
		};
		if (startOf(first) > endOf(right, ws)) first = first.kind === "date" ? {
			...first,
			date: withYear(first.date, year - 1)
		} : first.kind === "period" ? {
			...first,
			start: withYear(first.start, year - 1)
		} : first;
	}
	let a = {
		start: startOf(first),
		end: endOf(first, ws),
		time: timeOf(first)
	};
	let b = {
		start: startOf(right),
		end: endOf(right, ws),
		time: timeOf(right)
	};
	if (b.end < a.start) [a, b] = [b, a];
	const ua = unitOfSingle(first);
	const unit = ua === unitOfSingle(right) && first.kind === "period" ? ua : "day";
	return {
		kind: "range",
		start: a.start,
		end: b.end,
		unit,
		...a.time ? { startTime: a.time } : {},
		...b.time ? { endTime: b.time } : {}
	};
}
/** Reads `text` into what it means (see the file header); `invalid` or `incomplete` when it cannot. */
function parsePhrase(text, ctx) {
	const v = vocabulary(ctx.words ?? PARSE_WORDS, ctx.locale);
	const env = {
		ctx,
		v,
		today: ctx.today,
		year: Number(ctx.today.slice(0, 4)),
		nl: ctx.naturalLanguage ?? true,
		orders: ctx.orders ?? [numericDateOrder(ctx.locale)]
	};
	let s = normalize(text, v, ctx.locale);
	if (!s) return {
		ok: false,
		error: "invalid"
	};
	if (v.rangeStart) s = s.replace(new RegExp(`^(?:${v.rangeStart})\\s+`, "u"), "");
	let m;
	if (v.month) {
		const dash = "\\s*[-–—]\\s*";
		const yearAt = (y) => y ? fullYear(y, env.year) : env.year;
		if ((m = new RegExp(`^(\\d{1,2})${dash}(\\d{1,2})\\s*(${v.month})(?:\\s+(\\d{4}))?$`, "u").exec(s)) || (m = new RegExp(`^(${v.month})\\s*(\\d{1,2})${dash}(\\d{1,2})(?:\\s+(\\d{4}))?$`, "u").exec(s))) {
			const monthFirst = v.months.has(m[1] ?? "");
			const month = v.months.get((monthFirst ? m[1] : m[3]) ?? "") ?? 0;
			const [d1, d2] = monthFirst ? [m[2], m[3]] : [m[1], m[2]];
			const start = dateOf(yearAt(m[4]), month, num(d1));
			const end = dateOf(yearAt(m[4]), month, num(d2));
			return start && end ? {
				ok: true,
				phrase: {
					kind: "range",
					start: start < end ? start : end,
					end: start < end ? end : start,
					unit: "day"
				}
			} : {
				ok: false,
				error: "invalid"
			};
		}
	}
	if (/^\d{1,4}[./-](?:\d{1,2}[./-])?$/u.test(s) && !readSingle(s, env)) return {
		ok: false,
		error: "incomplete"
	};
	const joiners = [
		v.join ? `\\s+(?:${v.join})\\s+` : null,
		"\\s*[–—]\\s*",
		"\\s+-\\s+"
	].filter((j) => j !== null);
	const dangling = new RegExp(`(?:${v.join ? `\\s+(?:${v.join})|` : ""}\\s*[–—]|\\s+-)$`, "u");
	if (dangling.test(s)) return readSingle(s.replace(dangling, ""), env) ? {
		ok: false,
		error: "incomplete"
	} : {
		ok: false,
		error: "invalid"
	};
	const interval = /^(\d{4}-[^/\s]+)\/(\d{4}-[^/\s]+)$/u.exec(s);
	const splitAt = interval ? {
		left: interval[1] ?? "",
		right: interval[2] ?? ""
	} : splitRange(s, joiners);
	if (splitAt) {
		const left = readSingle(splitAt.left, env);
		const right = readSingle(splitAt.right, env);
		if (!left || !right) return {
			ok: false,
			error: "invalid"
		};
		return {
			ok: true,
			phrase: joinRange(left, right, env)
		};
	}
	const one = readSingle(s, env);
	if (!one) return {
		ok: false,
		error: "invalid"
	};
	if (one.kind === "date") return {
		ok: true,
		phrase: one.time ? {
			kind: "date",
			date: one.date,
			time: one.time
		} : {
			kind: "date",
			date: one.date
		}
	};
	if (one.kind === "period") return {
		ok: true,
		phrase: {
			kind: "period",
			unit: one.unit,
			start: one.start
		}
	};
	return {
		ok: true,
		phrase: one
	};
}
/** The first joiner splitting `s` into two non-empty sides. */
function splitRange(s, joiners) {
	for (const j of joiners) {
		const m = new RegExp(j, "u").exec(s);
		if (m && m.index > 0 && m.index + m[0].length < s.length) return {
			left: s.slice(0, m.index),
			right: s.slice(m.index + m[0].length)
		};
	}
	return null;
}
/** A list of days (`multiple` mode): split on `;`, or on `,` when every piece is a day on its own. */
function parseList(text, ctx) {
	const pieces = (text.includes(";") ? text.split(";") : text.split(",")).map((p) => p.trim()).filter(Boolean);
	if (pieces.length < 2) return parsePhrase(text, ctx);
	const dates = [];
	for (const p of pieces) {
		const r = parsePhrase(p, ctx);
		if (!r.ok || r.phrase.kind !== "date") return text.includes(";") ? {
			ok: false,
			error: r.ok ? "invalid" : r.error
		} : parsePhrase(text, ctx);
		dates.push(r.phrase.date);
	}
	return {
		ok: true,
		phrase: {
			kind: "dates",
			dates
		}
	};
}
/** The range of whole periods of `unit` covering `start`..`end`. */
const snap = (start, end, unit, weekStart) => ({
	start: periodStart(start, unit, weekStart),
	end: periodEnd(end, unit, weekStart)
});
/** True when `range` is exactly one period of `unit`. */
const isOnePeriod = (start, end, unit, weekStart) => periodStart(start, unit, weekStart) === start && periodEnd(start, unit, weekStart) === end;
/**
* Fits a phrase to what a picker holds: a day where a week, month, quarter or
* year is wanted stands for the one containing it; a period of the picker's unit
* or a coarser one fills a range of that unit; a single day in a range picker is
* `incomplete`; anything else is `wrong-kind` (a range in a single-day picker).
*/
function fitPhrase(phrase, target, weekStart) {
	const { selection, unit } = target;
	if (selection === "multiple") {
		if (phrase.kind === "dates") return {
			ok: true,
			value: [...new Set(phrase.dates)].toSorted()
		};
		return phrase.kind === "date" ? {
			ok: true,
			value: [phrase.date]
		} : {
			ok: false,
			error: "wrong-kind"
		};
	}
	if (phrase.kind === "dates") return {
		ok: false,
		error: "wrong-kind"
	};
	if (selection === "single") {
		if (phrase.kind === "date") return unit === "day" ? {
			ok: true,
			value: phrase.date,
			...phrase.time ? { time: phrase.time } : {}
		} : {
			ok: true,
			value: snap(phrase.date, phrase.date, unit, weekStart)
		};
		if (unit === "day") return {
			ok: false,
			error: "wrong-kind"
		};
		const start = phrase.start;
		const end = phrase.kind === "period" ? periodEnd(start, phrase.unit, weekStart) : phrase.end;
		return isOnePeriod(start, end, unit, weekStart) ? {
			ok: true,
			value: {
				start,
				end
			}
		} : {
			ok: false,
			error: "wrong-kind"
		};
	}
	if (phrase.kind === "date") return {
		ok: false,
		error: "incomplete"
	};
	if (phrase.kind === "period" && UNIT_RANK[phrase.unit] < UNIT_RANK[unit]) return {
		ok: false,
		error: "wrong-kind"
	};
	const end = phrase.kind === "period" ? periodEnd(phrase.start, phrase.unit, weekStart) : phrase.end;
	return {
		ok: true,
		value: snap(phrase.start, end, unit, weekStart)
	};
}
const isList = (v) => Array.isArray(v);
/** The first day a selection names: the day, the first listed day, or a range's start. */
function selectionStart(value) {
	if (typeof value === "string") return value;
	return isList(value) ? value[0] ?? null : value.start;
}
/**
* The rule a value breaks, if any: `out-of-range` when a day (or a range end)
* falls outside `min`/`max` (a period only when it lies wholly outside), then
* `disabled` when a picked day is blocked, or (week, month, quarter and year
* values) when every day of the first or last period is: the rule the drill
* views draw a period cell disabled by.
*/
function selectionError(value, unit, rules) {
	if (value === null) return void 0;
	const { min, max, isDateDisabled } = rules;
	if (typeof value === "string" || isList(value)) {
		const days = typeof value === "string" ? [value] : value;
		if (days.some((d) => min !== void 0 && d < min || max !== void 0 && d > max)) return "out-of-range";
		return isDateDisabled && days.some(isDateDisabled) ? "disabled" : void 0;
	}
	const { start, end } = value;
	const first = start ?? end;
	const last = end ?? start;
	if (first === null || last === null) return void 0;
	if (unit === "day") {
		if (min !== void 0 && first < min || max !== void 0 && last > max) return "out-of-range";
		return isDateDisabled && (start !== null && isDateDisabled(start) || end !== null && isDateDisabled(end)) ? "disabled" : void 0;
	}
	if (min !== void 0 && last < min || max !== void 0 && first > max) return "out-of-range";
	if (!isDateDisabled) return void 0;
	const check = (iso) => isDateDisabled(iso) ? { code: "custom" } : null;
	const firstEnd = unit === "week" ? addDays(first, 6) : periodEnd(first, unit);
	const lastStart = unit === "week" ? addDays(last, -6) : periodStart(last, unit);
	return periodBlocked(first, firstEnd, check) || periodBlocked(lastStart, last, check) ? "disabled" : void 0;
}
/**
* An open-ended range for an `openEnded` range picker: "from 1 jan" / "since
* q3" / "1 jan –" keep only a start, "until 31 mar" / "– 31 mar" only an end,
* snapped to the picker's unit. Null when the text is not one (a full range
* like "from 1 dec to 5 dec" reads as usual).
*/
function parseOpenEnded(text, target, ctx) {
	const v = vocabulary(ctx.words ?? PARSE_WORDS, ctx.locale);
	const s = normalize(text, v, ctx.locale);
	const forms = [
		[v.openFrom ? new RegExp(`^(?:${v.openFrom})\\s+(.+)$`, "u") : null, "start"],
		[v.openUntil ? new RegExp(`^(?:${v.openUntil})\\s+(.+)$`, "u") : null, "end"],
		[/^(.+?)\s*[-–—]$/u, "start"],
		[/^[-–—]\s*(.+)$/u, "end"]
	];
	for (const [re, side] of forms) {
		const rest = re?.exec(s)?.[1];
		if (rest === void 0) continue;
		const r = parsePhrase(rest, ctx);
		if (!r.ok || r.phrase.kind === "range" || r.phrase.kind === "dates") return null;
		const ws = ctx.weekStart;
		const first = r.phrase.kind === "date" ? r.phrase.date : r.phrase.start;
		const last = r.phrase.kind === "date" ? r.phrase.date : periodEnd(r.phrase.start, r.phrase.unit, ws);
		const value = side === "start" ? {
			start: periodStart(first, target.unit, ws),
			end: null
		} : {
			start: null,
			end: periodEnd(last, target.unit, ws)
		};
		const error = selectionError(value, target.unit, ctx);
		return error ? {
			ok: true,
			value,
			error
		} : {
			ok: true,
			value
		};
	}
	return null;
}
/** Parses `text` for a picker: the phrase, fitted to the target, checked against the rules. */
function parseSelection(text, target, ctx) {
	if (target.selection === "range" && target.openEnded) {
		const open = parseOpenEnded(text, target, ctx);
		if (open) return open;
	}
	const parsed = target.selection === "multiple" ? parseList(text, ctx) : parsePhrase(text, ctx);
	if (!parsed.ok) return parsed;
	const fit = fitPhrase(parsed.phrase, target, ctx.weekStart);
	if (!fit.ok) return fit;
	const error = selectionError(fit.value, target.unit, ctx);
	return error ? {
		...fit,
		error
	} : fit;
}
/** The text a period shows: a week by its ISO id, a month by name, a quarter by the template, a year by its number. */
function periodText(start, unit, ctx) {
	if (unit === "day") return formatIsoDate(start, ctx.locale);
	if (unit === "week") return localeWeekIsoId(periodStart(start, "week", ctx.weekStart));
	return formatPeriodKey(periodKey(start, unit), unit, ctx.locale, ctx.quarterLabel ?? "Q{quarter} {year}");
}
/** Joins a range's two ends in text; the parser splits on it. */
const RANGE_TEXT_JOIN = " – ";
/** Joins a list of days in text (`;`, as a medium date can hold a comma). */
const LIST_TEXT_JOIN = "; ";
/**
* A value as text the parser reads back to the same value (the text field shows
* it): a medium date, days joined by `; `, a range's ends formatted one by one,
* a week as `2026-W46`, a month by name, a quarter as `Q4 2026`, a year.
*/
function formatSelectionText(value, target, ctx) {
	if (value === null) return "";
	if (typeof value === "string") return formatIsoDate(value, ctx.locale);
	if (isList(value)) return value.map((d) => formatIsoDate(d, ctx.locale)).join("; ");
	if (!value.start) return value.end && target.selection === "range" ? `${RANGE_TEXT_JOIN.trimStart()}${periodText(target.unit === "day" ? value.end : periodStart(value.end, target.unit, ctx.weekStart), target.unit, ctx)}` : "";
	const first = periodText(value.start, target.unit, ctx);
	if (target.selection === "single") return first;
	if (!value.end) return `${first}${RANGE_TEXT_JOIN.trimEnd()}`;
	return `${first}${RANGE_TEXT_JOIN}${periodText(target.unit === "day" ? value.end : periodStart(value.end, target.unit, ctx.weekStart), target.unit, ctx)}`;
}
/**
* A date and a time as text the parser reads back to the same pair (a date-time picker's text field shows it): the
* medium date, a space, then the locale's time ("Nov 15, 2026 3:30 PM", "15.11.2026 15:30", "2026. 11. 15. 오후 3:30").
*/
function formatDateTimeText(date, time, ctx = {}) {
	return `${formatIsoDate(date, ctx.locale)} ${formatIsoTime(time, ctx.locale, {
		seconds: ctx.seconds,
		hour12: ctx.hour12
	})}`;
}
/** Today in the formats a picker of `target` accepts, the locale's first (the field's hint). */
function acceptedFormats(target, ctx) {
	const { today, locale } = ctx;
	if (target.unit !== "day") {
		const iso = target.unit === "week" ? localeWeekIsoId(periodStart(today, "week", ctx.weekStart)) : periodKey(today, target.unit);
		const named = periodText(today, target.unit, ctx);
		return named === iso ? [{
			id: "iso",
			example: iso
		}] : [{
			id: "period",
			example: named
		}, {
			id: "iso",
			example: iso
		}];
	}
	const all = [
		{
			id: "numeric",
			example: new Intl.DateTimeFormat(locale, {
				year: "numeric",
				month: "2-digit",
				day: "2-digit",
				timeZone: "UTC"
			}).format(toUtcDate(today))
		},
		{
			id: "medium",
			example: formatIsoDate(today, locale)
		},
		{
			id: "iso",
			example: today
		}
	];
	return all.filter((f, i) => all.findIndex((g) => g.example === f.example) === i);
}
/** Weeks in an ISO week-numbering year (52 or 53): the week of 28 December is always the last. */
function isoWeeksInYear(year) {
	return Number(isoWeekId(toIsoDate({
		year,
		month: 12,
		day: 28
	})).slice(-2));
}
/** Shifts a selection by `n` periods of `unit` (the field's + and − keys): a day, each listed day, or both range ends. */
function shiftSelection(value, unit, n, weekStart) {
	if (typeof value === "string") return addPeriods(value, unit, n);
	if (isList(value)) return value.map((d) => addPeriods(d, unit, n));
	if (!value.start) return value;
	if (unit === "day") return {
		start: addDays(value.start, n),
		end: value.end ? addDays(value.end, n) : null
	};
	return {
		start: periodStart(addPeriods(value.start, unit, n), unit, weekStart),
		end: value.end ? periodEnd(addPeriods(periodStart(value.end, unit, weekStart), unit, n), unit, weekStart) : null
	};
}
/** The whole period of `unit` around today as a selection of `target`'s shape (the T key). */
function todaySelection(target, today, weekStart) {
	if (target.selection === "multiple") return [today];
	if (target.unit === "day") return target.selection === "single" ? today : {
		start: today,
		end: today
	};
	return snap(today, today, target.unit, weekStart);
}
/** Days in a list a preset may expand to (`multiple` mode): a year's worth, so a "last 12 months" preset cannot build a huge list. */
const MAX_LISTED_DAYS = 366;
/**
* A day range (what a preset resolves to) fitted to what a picker holds: a
* single day takes its start; a week, month, quarter or year the period holding
* its start; a range of days stays; a range of periods covers the whole periods
* from its start to its end; a list of days lists every day in it (at most a
* year's worth). Open-ended ranges keep their missing end (range targets only).
*/
function fitRangeToTarget(range, target, weekStart) {
	const { start, end } = range;
	if (target.selection === "range") return {
		start: start ? periodStart(start, target.unit, weekStart) : null,
		end: end ? periodEnd(end, target.unit, weekStart) : null
	};
	if (!start) return null;
	if (target.selection === "multiple") {
		const days = [];
		for (let d = start; d <= (end ?? start) && days.length < MAX_LISTED_DAYS; d = addDays(d, 1)) days.push(d);
		return days;
	}
	return target.unit === "day" ? start : snap(start, start, target.unit, weekStart);
}
//#endregion
export { DATE_FIELD_ERRORS, LIST_TEXT_JOIN, PARSE_WORDS, RANGE_TEXT_JOIN, acceptedFormats, fitPhrase, fitRangeToTarget, formatDateTimeText, formatSelectionText, isoWeeksInYear, numericDateOrder, parsePhrase, parseSelection, selectionError, selectionStart, shiftSelection, todaySelection };
