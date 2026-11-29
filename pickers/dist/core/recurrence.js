import { dateFormatter, pluralRules } from "./intl.js";
import { addDays, addMonths, daysInMonth, formatIsoDate, parseIsoDate, toIsoDate, weekdayOf } from "./date.js";
//#region src/core/recurrence.ts
/** The frequencies the editor offers (RFC 5545 FREQ values). */
const RECURRENCE_FREQUENCIES = [
	"DAILY",
	"WEEKLY",
	"MONTHLY",
	"YEARLY"
];
/** How a rule ends: `never`, after `count` occurrences, or on the `until` date (inclusive). */
const RECURRENCE_ENDS = [
	"never",
	"count",
	"until"
];
/** Which week of the month a monthly-by-weekday rule picks; -1 is "the last". */
const WEEK_ORDINALS = [
	1,
	2,
	3,
	4,
	5,
	-1
];
/** RRULE weekday codes indexed by `Weekday` (0 = Sunday, the `getUTCDay` numbering). */
const WEEKDAY_CODES = [
	"SU",
	"MO",
	"TU",
	"WE",
	"TH",
	"FR",
	"SA"
];
/** Default occurrence count when the user switches the end to "after N". */
const DEFAULT_RECURRENCE_COUNT = 10;
/** Default `until` distance (in months) when the user switches the end to "on date". */
const DEFAULT_UNTIL_MONTHS = 3;
/** A safety cap on the periods an expansion walks, so a rule that never matches (BYMONTHDAY=31 every 12 months from February) terminates. */
const MAX_RRULE_PERIODS = 1e4;
const DAYS_IN_WEEK = 7;
/** RFC 5545's default week start (WKST=MO), which decides which weeks an INTERVAL>1 weekly rule skips. */
const RRULE_WEEK_START = 1;
const isWeekday = (n) => Number.isInteger(n) && n >= 0 && n <= 6;
/** Any integer folded onto a `Weekday` (7 → 0, -1 → 6), for "week start + i" loops. */
const weekdayFromIndex = (n) => {
	const w = (n % DAYS_IN_WEEK + DAYS_IN_WEEK) % DAYS_IN_WEEK;
	return isWeekday(w) ? w : 0;
};
/** Which week of its month `iso` falls in (1–5), and whether it is that weekday's last one. */
function weekOfMonth(iso) {
	const d = parseIsoDate(iso);
	if (!d) return {
		ordinal: 1,
		isLast: false
	};
	const n = Math.ceil(d.day / DAYS_IN_WEEK);
	return {
		ordinal: n === 1 || n === 2 || n === 3 || n === 4 || n === 5 ? n : 1,
		isLast: d.day + DAYS_IN_WEEK > daysInMonth(d.year, d.month)
	};
}
/** The editor's starting rule for an event on `start`: weekly on its weekday, monthly on its date, ending never. */
function defaultRule(start, freq = "WEEKLY") {
	const d = parseIsoDate(start);
	const weekday = d ? weekdayOf(start) : RRULE_WEEK_START;
	return {
		freq,
		interval: 1,
		weekdays: [weekday],
		monthlyMode: "date",
		monthDay: d?.day ?? 1,
		ordinal: d ? weekOfMonth(start).ordinal : 1,
		ordinalWeekday: weekday,
		end: "never",
		count: 10,
		until: d ? addMonths(start, DEFAULT_UNTIL_MONTHS) : start
	};
}
/** The monthly options a start date offers; "last" appears only when the start is in its weekday's last week. */
function monthlyChoices(start) {
	const d = parseIsoDate(start);
	if (!d) return [{
		key: "date",
		patch: {
			monthlyMode: "date",
			monthDay: 1
		}
	}];
	const weekday = weekdayOf(start);
	const { ordinal, isLast } = weekOfMonth(start);
	const choices = [{
		key: "date",
		patch: {
			monthlyMode: "date",
			monthDay: d.day
		}
	}, {
		key: "ordinal",
		patch: {
			monthlyMode: "weekday",
			ordinal,
			ordinalWeekday: weekday
		}
	}];
	if (isLast) choices.push({
		key: "last",
		patch: {
			monthlyMode: "weekday",
			ordinal: -1,
			ordinalWeekday: weekday
		}
	});
	return choices;
}
/** Weekdays in RRULE order (Monday first, WKST=MO), deduplicated. */
function sortedWeekdays(days) {
	const order = (w) => (w - RRULE_WEEK_START + DAYS_IN_WEEK) % DAYS_IN_WEEK;
	return [...new Set(days)].toSorted((a, b) => order(a) - order(b));
}
const positiveInt = (n, fallback = 1) => Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback;
/**
* The canonical RRULE value (no `RRULE:` prefix): FREQ, INTERVAL (omitted when
* 1), BYDAY / BYMONTHDAY for the active mode, then COUNT or UNTIL (`YYYYMMDD`).
*/
function buildRRule(rule) {
	const parts = [`FREQ=${rule.freq}`];
	const interval = positiveInt(rule.interval);
	if (interval !== 1) parts.push(`INTERVAL=${interval}`);
	if (rule.freq === "WEEKLY" && rule.weekdays.length > 0) parts.push(`BYDAY=${sortedWeekdays(rule.weekdays).map((w) => WEEKDAY_CODES[w]).join(",")}`);
	if (rule.freq === "MONTHLY") {
		if (rule.monthlyMode === "date") parts.push(`BYMONTHDAY=${Math.min(31, positiveInt(rule.monthDay))}`);
		else parts.push(`BYDAY=${rule.ordinal}${WEEKDAY_CODES[rule.ordinalWeekday]}`);
	}
	if (rule.end === "count") parts.push(`COUNT=${positiveInt(rule.count, 10)}`);
	if (rule.end === "until" && parseIsoDate(rule.until)) parts.push(`UNTIL=${rule.until.replaceAll("-", "")}`);
	return parts.join(";");
}
const isFrequency = (v) => RECURRENCE_FREQUENCIES.some((f) => f === v);
const codeToWeekday = (code) => {
	const i = WEEKDAY_CODES.findIndex((c) => c === code);
	return isWeekday(i) ? i : null;
};
const toOrdinal = (n) => WEEK_ORDINALS.find((o) => o === n) ?? null;
/** A whole number of at least 1, written as a number. */
const isCount = (v) => Number.isInteger(Number(v)) && Number(v) >= 1;
const UNTIL_VALUE = /^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/;
const BYDAY_ITEM = /^([+-]?\d{1,2})?([A-Z]{2})$/;
/** A comma list of non-zero integers within `[min, max]` (by absolute value when `signed`); `ok` is false when any item was dropped. */
function intList(v, min, max, signed) {
	const raw = v.split(",");
	const items = raw.map(Number).filter((n) => Number.isInteger(n) && n !== 0 && (signed ? Math.abs(n) >= min && Math.abs(n) <= max : n >= min && n <= max));
	return {
		items,
		ok: items.length === raw.length
	};
}
/**
* Reads an RRULE value (with or without the `RRULE:` prefix, any case). `undefined` when FREQ is missing or not one of
* the four frequencies. Lenient like a calendar must be with what other software wrote: a value that does not read is
* skipped (and named in `invalid`), a part it does not know is kept in `unsupported`, a repeated part's last value wins.
*/
function parseRRuleParts(value) {
	const body = value.trim().replace(/^RRULE:/i, "");
	let freq;
	let interval = 1;
	let count;
	let until;
	let byDay;
	let byMonthDay;
	let byMonth;
	let bySetPos;
	let weekStart = RRULE_WEEK_START;
	const unsupported = [];
	const invalid = [];
	const seen = /* @__PURE__ */ new Set();
	for (const part of body.split(";")) {
		if (!part) continue;
		const eq = part.indexOf("=");
		const key = (eq < 0 ? part : part.slice(0, eq)).toUpperCase();
		const v = eq < 0 ? "" : part.slice(eq + 1).toUpperCase();
		if (eq <= 0 || seen.has(key)) invalid.push(key);
		seen.add(key);
		if (key === "FREQ") freq = isFrequency(v) ? v : void 0;
		else if (key === "INTERVAL") {
			interval = isCount(v) ? Number(v) : Math.max(1, Number.parseInt(v, 10) || 1);
			if (!isCount(v)) invalid.push(key);
		} else if (key === "COUNT") {
			count = isCount(v) ? Number(v) : Math.max(0, Number.parseInt(v, 10) || 0);
			if (!isCount(v)) invalid.push(key);
		} else if (key === "UNTIL") {
			const m = UNTIL_VALUE.exec(v);
			if (m) {
				const [, y = "", mo = "", d = "", h, mi = "0", sec = "0", z] = m;
				until = {
					year: +y,
					month: +mo,
					day: +d,
					...h === void 0 ? {} : { time: {
						hour: +h,
						minute: +mi,
						second: +sec
					} },
					utc: z === "Z"
				};
				if (!parseIsoDate(`${y}-${mo}-${d}`)) invalid.push(key);
			} else invalid.push(key);
		} else if (key === "BYDAY") {
			byDay = [];
			for (const item of v.split(",")) {
				const m = BYDAY_ITEM.exec(item);
				const weekday = m ? codeToWeekday(m[2] ?? "") : null;
				if (m && weekday !== null) byDay.push({
					weekday,
					nth: m[1] ? Number.parseInt(m[1], 10) : 0
				});
				else invalid.push(key);
			}
		} else if (key === "BYMONTHDAY") {
			const list = intList(v, 1, 31, true);
			byMonthDay = list.items;
			if (!list.ok) invalid.push(key);
		} else if (key === "BYMONTH") {
			const list = intList(v, 1, 12, false);
			byMonth = list.items;
			if (!list.ok) invalid.push(key);
		} else if (key === "BYSETPOS") {
			const list = intList(v, 1, Number.MAX_SAFE_INTEGER, true);
			bySetPos = list.items;
			if (!list.ok) invalid.push(key);
		} else if (key === "WKST") {
			const w = codeToWeekday(v);
			weekStart = w ?? RRULE_WEEK_START;
			if (w === null) invalid.push(key);
		} else unsupported.push(key);
	}
	if (!freq) return void 0;
	return {
		freq,
		interval,
		count,
		until,
		byDay,
		byMonthDay,
		byMonth,
		bySetPos,
		weekStart,
		unsupported: unsupported.length ? unsupported : void 0,
		invalid: invalid.length ? [...new Set(invalid)] : void 0
	};
}
const pad2 = (n) => String(n).padStart(2, "0");
/** Writes the parts back as `FREQ=…;…` (no prefix): INTERVAL when over 1, the BY parts, COUNT, UNTIL, then WKST when not Monday. */
function formatRRuleParts(parts) {
	const out = [`FREQ=${parts.freq}`];
	if (parts.interval > 1) out.push(`INTERVAL=${parts.interval}`);
	if (parts.byDay?.length) out.push(`BYDAY=${parts.byDay.map((d) => `${d.nth || ""}${WEEKDAY_CODES[d.weekday]}`).join(",")}`);
	if (parts.byMonthDay?.length) out.push(`BYMONTHDAY=${parts.byMonthDay.join(",")}`);
	if (parts.byMonth?.length) out.push(`BYMONTH=${parts.byMonth.join(",")}`);
	if (parts.bySetPos?.length) out.push(`BYSETPOS=${parts.bySetPos.join(",")}`);
	if (parts.count !== void 0) out.push(`COUNT=${parts.count}`);
	if (parts.until) {
		const u = parts.until;
		const date = `${String(u.year).padStart(4, "0")}${pad2(u.month)}${pad2(u.day)}`;
		out.push(`UNTIL=${date}${u.time ? `T${pad2(u.time.hour)}${pad2(u.time.minute)}${pad2(u.time.second)}${u.utc ? "Z" : ""}` : ""}`);
	}
	if (parts.weekStart !== RRULE_WEEK_START) out.push(`WKST=${WEEKDAY_CODES[parts.weekStart]}`);
	return out.join(";");
}
/** Year and month (1–12) `months` after `year`/`month`. */
function monthAfter(year, month, months) {
	const total = year * 12 + (month - 1) + months;
	return {
		year: Math.floor(total / 12),
		month: (total % 12 + 12) % 12 + 1
	};
}
/** The days of `year`/`month` (1–12) a BYMONTHDAY list names; days the month lacks are dropped. */
function monthDays(year, month, byMonthDay) {
	const total = daysInMonth(year, month);
	return byMonthDay.map((d) => d > 0 ? d : total + d + 1).filter((d) => d >= 1 && d <= total);
}
/** The days of `year`/`month` a BYDAY list names (ordinals count within the month: 2TU, -1FR). */
function monthDaysByDay(year, month, byDay) {
	const total = daysInMonth(year, month);
	const firstWeekday = weekdayOf(toIsoDate({
		year,
		month,
		day: 1
	}));
	const out = /* @__PURE__ */ new Set();
	for (const { weekday, nth } of byDay) {
		const matches = [];
		for (let d = 1 + (weekday - firstWeekday + DAYS_IN_WEEK) % DAYS_IN_WEEK; d <= total; d += DAYS_IN_WEEK) matches.push(d);
		if (nth === 0) matches.forEach((d) => out.add(d));
		else {
			const pick = nth > 0 ? matches[nth - 1] : matches[matches.length + nth];
			if (pick !== void 0) out.add(pick);
		}
	}
	return [...out];
}
/** The candidate days of one month for a MONTHLY or YEARLY rule. */
function candidatesInMonth(year, month, parts, startDay) {
	let days;
	if (parts.byDay?.length && parts.byMonthDay?.length) {
		const allowed = new Set(parts.byDay.map((d) => d.weekday));
		days = monthDays(year, month, parts.byMonthDay).filter((d) => allowed.has(weekdayOf(toIsoDate({
			year,
			month,
			day: d
		}))));
	} else if (parts.byDay?.length) days = monthDaysByDay(year, month, parts.byDay);
	else if (parts.byMonthDay?.length) days = monthDays(year, month, parts.byMonthDay);
	else days = startDay <= daysInMonth(year, month) ? [startDay] : [];
	return days.map((day) => toIsoDate({
		year,
		month,
		day
	}));
}
/** Period `k`'s candidate dates (the k-th day / week / month / year step from `start`), sorted, BYSETPOS applied. */
function periodCandidates(parts, start, k) {
	const s = parseIsoDate(start);
	if (!s) return [];
	const step = k * parts.interval;
	let out = [];
	if (parts.freq === "DAILY") {
		out = [addDays(start, step)];
		if (parts.byDay?.length) out = out.filter((d) => parts.byDay?.some((b) => b.weekday === weekdayOf(d)));
		if (parts.byMonthDay?.length) {
			const byMonthDay = parts.byMonthDay;
			out = out.filter((d) => {
				const p = parseIsoDate(d);
				return p !== null && monthDays(p.year, p.month, byMonthDay).includes(p.day);
			});
		}
	} else if (parts.freq === "WEEKLY") {
		const week = addDays(start, -((weekdayOf(start) - parts.weekStart + DAYS_IN_WEEK) % DAYS_IN_WEEK) + step * DAYS_IN_WEEK);
		const weekdays = parts.byDay?.length ? parts.byDay.map((b) => b.weekday) : [weekdayOf(start)];
		out = Array.from({ length: DAYS_IN_WEEK }, (_, i) => addDays(week, i)).filter((d) => weekdays.includes(weekdayOf(d)));
	} else if (parts.freq === "MONTHLY") {
		const { year, month } = monthAfter(s.year, s.month, step);
		out = candidatesInMonth(year, month, parts, s.day);
	} else {
		const year = s.year + step;
		const months = parts.byMonth?.length ? parts.byMonth : [s.month];
		for (const month of months) out.push(...candidatesInMonth(year, month, parts, s.day));
	}
	if (parts.byMonth?.length && parts.freq !== "YEARLY") {
		const byMonth = parts.byMonth;
		out = out.filter((d) => byMonth.includes(parseIsoDate(d)?.month ?? 0));
	}
	out = [...new Set(out)].toSorted();
	if (parts.bySetPos?.length) {
		const picked = parts.bySetPos.map((p) => p > 0 ? out[p - 1] : out[out.length + p]).filter((d) => d !== void 0);
		out = [...new Set(picked)].toSorted();
	}
	return out;
}
/** The UNTIL date as an ISO date (its time, if any, ignored). */
const untilDate = (until) => toIsoDate({
	year: until.year,
	month: until.month,
	day: until.day
});
/**
* The dates the rule produces from `start` (the first occurrence when it matches, as RFC 5545 counts it), in order,
* honouring COUNT and UNTIL; stop iterating whenever you have enough. Dates before `start` in its own period are
* skipped, and so are days a month lacks (BYMONTHDAY=31 has no April; 29 February in a yearly rule's common years):
* RFC 5545 semantics, not clamping. At most `MAX_RRULE_PERIODS` periods are walked.
*/
function* expandRRuleParts(parts, start, options = {}) {
	if (!parseIsoDate(start)) return;
	const until = parts.until;
	const pastUntil = options.pastUntil ?? (until ? (date) => date > untilDate(until) : () => false);
	let emitted = 0;
	for (let k = 0; k < MAX_RRULE_PERIODS; k++) {
		for (const date of periodCandidates(parts, start, k)) {
			if (date < start) continue;
			if (pastUntil(date)) return;
			if (parts.count !== void 0 && emitted >= parts.count) return;
			emitted++;
			yield date;
		}
		if (parts.count !== void 0 && emitted >= parts.count) return;
	}
}
const ORDINAL_WORDS = {
	1: "first",
	2: "second",
	3: "third",
	4: "fourth",
	5: "fifth",
	[-1]: "last",
	[-2]: "second to last"
};
const UNIT_WORDS = {
	DAILY: "day",
	WEEKLY: "week",
	MONTHLY: "month",
	YEARLY: "year"
};
/** A short English summary of any rule the grammar reads: "Every 2 weeks on Mon, Wed · 10 times" (day and month names follow `locale`). */
function describeRRuleParts(parts, locale = "en-US") {
	const dayName = (w) => weekdayLongName(w, locale, "short");
	const monthName = (m) => dateFormatter(locale, {
		month: "short",
		timeZone: "UTC"
	}).format(new Date(Date.UTC(2026, m - 1, 1)));
	const unit = UNIT_WORDS[parts.freq];
	let text = parts.interval === 1 ? `Every ${unit}` : `Every ${parts.interval} ${unit}s`;
	const weekdaysOnly = parts.byDay?.length === 5 && parts.byDay.every((d) => d.nth === 0 && d.weekday >= 1 && d.weekday <= 5);
	if (parts.freq === "WEEKLY" && weekdaysOnly && parts.interval === 1) text = "Every weekday";
	else if (parts.byDay?.length) text += ` on ${parts.byDay.map((d) => (d.nth ? `the ${ORDINAL_WORDS[d.nth] ?? `${d.nth}th`} ` : "") + dayName(d.weekday)).join(", ")}`;
	if (parts.byMonthDay?.length) text += ` on day ${parts.byMonthDay.map((d) => d === -1 ? "last" : String(d)).join(", ")}`;
	if (parts.byMonth?.length) text += ` in ${parts.byMonth.map(monthName).join(", ")}`;
	if (parts.count !== void 0) text += ` · ${parts.count} times`;
	if (parts.until) text += ` · until ${formatIsoDate(untilDate(parts.until), locale)}`;
	return text;
}
/**
* Parses an RRULE value (with or without the `RRULE:` prefix) into editor
* state; fields the value does not set come from `fallback` (pass
* `defaultRule(start)` so a bare `FREQ=MONTHLY` picks the start's day). `null`
* for anything malformed or outside the model. Reads the value with
* `parseRRuleParts`, then keeps only what the editor can show exactly.
*/
function parseRRule(value, fallback = defaultRule("2000-01-03")) {
	const parts = parseRRuleParts(value);
	if (!parts || parts.invalid || parts.unsupported || parts.byMonth || parts.bySetPos || parts.weekStart !== RRULE_WEEK_START) return null;
	const { freq, byDay, byMonthDay } = parts;
	let rule = {
		...fallback,
		freq,
		interval: parts.interval,
		end: "never"
	};
	if (freq === "DAILY" || freq === "YEARLY") {
		if (byDay !== void 0 || byMonthDay !== void 0) return null;
	} else if (freq === "WEEKLY") {
		if (byMonthDay !== void 0) return null;
		if (byDay !== void 0) {
			if (byDay.some((d) => d.nth !== 0)) return null;
			rule = {
				...rule,
				weekdays: sortedWeekdays(byDay.map((d) => d.weekday))
			};
		}
	} else {
		if (byDay !== void 0 && byMonthDay !== void 0) return null;
		if (byMonthDay !== void 0) {
			const [day] = byMonthDay;
			if (byMonthDay.length !== 1 || day === void 0 || day < 1) return null;
			rule = {
				...rule,
				monthlyMode: "date",
				monthDay: day
			};
		} else if (byDay !== void 0) {
			const [only] = byDay;
			const ordinal = only && byDay.length === 1 ? toOrdinal(only.nth) : null;
			if (!only || ordinal === null) return null;
			rule = {
				...rule,
				monthlyMode: "weekday",
				ordinal,
				ordinalWeekday: only.weekday
			};
		} else rule = {
			...rule,
			monthlyMode: "date"
		};
	}
	if (parts.count !== void 0 && parts.until !== void 0) return null;
	if (parts.count !== void 0) rule = {
		...rule,
		end: "count",
		count: parts.count
	};
	if (parts.until !== void 0) rule = {
		...rule,
		end: "until",
		until: untilDate(parts.until)
	};
	return rule;
}
/** The editor's rule as grammar parts (what `buildRRule` writes, read back). */
function ruleParts(rule) {
	const until = rule.end === "until" ? parseIsoDate(rule.until) : null;
	return {
		freq: rule.freq,
		interval: positiveInt(rule.interval),
		weekStart: RRULE_WEEK_START,
		...rule.freq === "WEEKLY" && rule.weekdays.length > 0 ? { byDay: sortedWeekdays(rule.weekdays).map((weekday) => ({
			weekday,
			nth: 0
		})) } : {},
		...rule.freq === "MONTHLY" ? rule.monthlyMode === "date" ? { byMonthDay: [Math.min(31, positiveInt(rule.monthDay))] } : { byDay: [{
			weekday: rule.ordinalWeekday,
			nth: rule.ordinal
		}] } : {},
		...rule.end === "count" ? { count: positiveInt(rule.count, 10) } : {},
		...until ? { until: {
			year: until.year,
			month: until.month,
			day: until.day,
			utc: false
		} } : {}
	};
}
/**
* The first `limit` dates the rule produces on or after `start`, honouring
* COUNT and UNTIL (`expandRRuleParts` over the rule's parts).
*/
function occurrences(rule, start, limit) {
	const out = [];
	if (limit <= 0) return out;
	for (const date of expandRRuleParts(ruleParts(rule), start)) {
		out.push(date);
		if (out.length >= limit) break;
	}
	return out;
}
const EN_UNITS = {
	DAILY: {
		one: "day",
		other: "days",
		adverb: "Daily"
	},
	WEEKLY: {
		one: "week",
		other: "weeks",
		adverb: "Weekly"
	},
	MONTHLY: {
		one: "month",
		other: "months",
		adverb: "Monthly"
	},
	YEARLY: {
		one: "year",
		other: "years",
		adverb: "Yearly"
	}
};
const EN_ORDINALS = {
	1: "first",
	2: "second",
	3: "third",
	4: "fourth",
	5: "fifth",
	[-1]: "last"
};
/** English summary phrases (the default). */
const ENGLISH_RECURRENCE_PHRASES = {
	frequency: (freq, interval, plural) => interval === 1 ? EN_UNITS[freq].adverb : `Every ${interval} ${plural === "one" ? EN_UNITS[freq].one : EN_UNITS[freq].other}`,
	onWeekdays: (days) => ` on ${days}`,
	onMonthDay: (day) => ` on day ${day}`,
	onOrdinalWeekday: (ordinal, weekday) => ` on the ${EN_ORDINALS[ordinal]} ${weekday}`,
	onYearDay: (date) => ` on ${date}`,
	count: (n, plural) => `, ${n} ${plural === "one" ? "time" : "times"}`,
	until: (date) => ` until ${date}`
};
/** A weekday's long name in `locale` (2023-01-01 was a Sunday). */
function weekdayLongName(weekday, locale, width = "long") {
	return dateFormatter(locale, {
		weekday: width,
		timeZone: "UTC"
	}).format(new Date(Date.UTC(2023, 0, 1 + weekday)));
}
/**
* A one-line description: "Every 2 weeks on Monday and Wednesday, 10 times",
* "Monthly on the last Friday until Dec 31, 2026". Day and month names, the
* weekday list, the until date and plural choice follow `locale` through Intl;
* the sentence frame comes from `phrases` (English by default).
*/
function summarizeRule(rule, start, locale, phrases = ENGLISH_RECURRENCE_PHRASES) {
	const plural = pluralRules(locale);
	const interval = positiveInt(rule.interval);
	let text = phrases.frequency(rule.freq, interval, plural.select(interval));
	if (rule.freq === "WEEKLY") {
		const days = rule.weekdays.length > 0 ? sortedWeekdays(rule.weekdays) : parseIsoDate(start) ? [weekdayOf(start)] : [];
		if (days.length > 0) text += phrases.onWeekdays(new Intl.ListFormat(locale, { type: "conjunction" }).format(days.map((w) => weekdayLongName(w, locale))));
	} else if (rule.freq === "MONTHLY") text += rule.monthlyMode === "date" ? phrases.onMonthDay(rule.monthDay) : phrases.onOrdinalWeekday(rule.ordinal, weekdayLongName(rule.ordinalWeekday, locale));
	else if (rule.freq === "YEARLY" && parseIsoDate(start)) text += phrases.onYearDay(formatIsoDate(start, locale, {
		month: "long",
		day: "numeric"
	}));
	if (rule.end === "count") {
		const n = positiveInt(rule.count, 10);
		text += phrases.count(n, plural.select(n));
	} else if (rule.end === "until" && parseIsoDate(rule.until)) text += phrases.until(formatIsoDate(rule.until, locale));
	return text;
}
//#endregion
export { DEFAULT_RECURRENCE_COUNT, ENGLISH_RECURRENCE_PHRASES, MAX_RRULE_PERIODS, RECURRENCE_ENDS, RECURRENCE_FREQUENCIES, WEEKDAY_CODES, WEEK_ORDINALS, buildRRule, defaultRule, describeRRuleParts, expandRRuleParts, formatRRuleParts, monthlyChoices, occurrences, parseRRule, parseRRuleParts, ruleParts, summarizeRule, weekOfMonth, weekdayFromIndex, weekdayLongName };
