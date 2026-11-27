//#region src/core/time.ts
const ISO_TIME = /^(\d{2}):(\d{2})(?::(\d{2}))?$/;
const MINUTES_PER_DAY = 1440;
const pad = (n) => String(n).padStart(2, "0");
/** Parses `HH:mm[:ss]`; `null` for anything malformed or out of range. */
function parseIsoTime(value) {
	const m = value ? ISO_TIME.exec(value) : null;
	if (!m) return null;
	const hour = Number(m[1]);
	const minute = Number(m[2]);
	const second = m[3] === void 0 ? 0 : Number(m[3]);
	if (hour > 23 || minute > 59 || second > 59) return null;
	return {
		hour,
		minute,
		second
	};
}
/** Formats parts as `HH:mm`, or `HH:mm:ss` when `withSeconds`. */
function toIsoTime(t, withSeconds = false) {
	const base = `${pad(t.hour)}:${pad(t.minute)}`;
	return withSeconds ? `${base}:${pad(t.second)}` : base;
}
/** Minutes since midnight, for comparing and stepping. */
const timeToMinutes = (t) => t.hour * 60 + t.minute;
/** The time `m` minutes after midnight, wrapped into one day (seconds 0). */
const minutesToTime = (m) => {
	const wrapped = (Math.floor(m) % MINUTES_PER_DAY + MINUTES_PER_DAY) % MINUTES_PER_DAY;
	return {
		hour: Math.floor(wrapped / 60),
		minute: wrapped % 60,
		second: 0
	};
};
/** True when the locale shows a 12-hour clock with a day period (en-US yes, de-DE no). */
function localeUses12Hour(locale) {
	const cycle = new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hourCycle;
	return cycle === "h11" || cycle === "h12";
}
/** Formats a time with Intl: "2:30 PM" / "14:30". */
function formatIsoTime(iso, locale, opts = {}) {
	const t = parseIsoTime(iso);
	if (!t) return "";
	return new Intl.DateTimeFormat(locale, {
		hour: "numeric",
		minute: "2-digit",
		second: opts.seconds ? "2-digit" : void 0,
		hour12: opts.hour12,
		timeZone: "UTC"
	}).format(new Date(Date.UTC(2e3, 0, 1, t.hour, t.minute, t.second)));
}
/**
* Times from `min` to `max` (inclusive) every `stepMinutes`, as `HH:mm`. The
* list a time picker's popover offers; a bound that is not on the step grid is
* rounded inward.
*/
function timeSlots(stepMinutes, min = "00:00", max = "23:59") {
	const step = Math.max(1, Math.floor(stepMinutes));
	const lo = parseIsoTime(min);
	const hi = parseIsoTime(max);
	const from = Math.ceil((lo ? timeToMinutes(lo) : 0) / step) * step;
	const to = hi ? timeToMinutes(hi) : 1439;
	const out = [];
	for (let m = from; m <= to; m += step) out.push(toIsoTime(minutesToTime(m)));
	return out;
}
/** The slot nearest to `iso`, so the list opens scrolled to the current value. */
function nearestSlot(slots, iso) {
	const t = parseIsoTime(iso);
	if (!t || slots.length === 0) return null;
	const target = timeToMinutes(t);
	let best = slots[0];
	let bestDistance = Number.POSITIVE_INFINITY;
	for (const slot of slots) {
		const s = parseIsoTime(slot);
		const distance = s ? Math.abs(timeToMinutes(s) - target) : Number.POSITIVE_INFINITY;
		if (distance < bestDistance) {
			best = slot;
			bestDistance = distance;
		}
	}
	return best;
}
/** Splits `YYYY-MM-DDTHH:mm[:ss]` into its date and time; either may be null. */
function splitDateTime(value) {
	if (!value) return {
		date: null,
		time: null
	};
	const [date = "", time = ""] = value.split("T");
	return {
		date: date || null,
		time: time || null
	};
}
/** Joins a date and time; null unless both are present. */
function joinDateTime(date, time) {
	return date && time ? `${date}T${time}` : null;
}
/** Formats a date-time with Intl: "15 Oct 2026, 14:30". */
function formatIsoDateTime(value, locale) {
	const { date, time } = splitDateTime(value);
	const t = parseIsoTime(time);
	const m = date ? /^(\d{4})-(\d{2})-(\d{2})$/.exec(date) : null;
	if (!t || !m) return "";
	return new Intl.DateTimeFormat(locale, {
		dateStyle: "medium",
		timeStyle: "short",
		timeZone: "UTC"
	}).format(new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), t.hour, t.minute)));
}
/**
* How fine a picker's value is: `day` is a date alone; `hour`, `minute` and
* `second` add a time of that precision. The value stays a floating ISO
* date-time: an hour-precision value is
* `2026-11-11T14:00`, a minute one `2026-11-11T14:30`, a second one
* `2026-11-11T14:30:15`.
*/
const TIME_GRANULARITIES = [
	"day",
	"hour",
	"minute",
	"second"
];
/** The time units a panel edits, largest first; a precision is the smallest one shown. */
const TIME_UNITS = [
	"hour",
	"minute",
	"second"
];
/** Seconds in a minute. */
const SECONDS_PER_MINUTE = 60;
/** Seconds in an hour. */
const SECONDS_PER_HOUR = 3600;
/** Seconds in a day. */
const SECONDS_PER_DAY = 86400;
const HOURS_PER_DAY = 24;
const HALF_DAY_HOURS = 12;
const NOON = {
	hour: 12,
	minute: 0,
	second: 0
};
/** Seconds since midnight (the seconds count, unlike `timeToMinutes`). */
const timeToSeconds = (t) => t.hour * SECONDS_PER_HOUR + t.minute * 60 + t.second;
/** Seconds since midnight → a wall time, wrapping past midnight either way. */
function secondsToTime(s) {
	const wrapped = (Math.floor(s) % SECONDS_PER_DAY + SECONDS_PER_DAY) % SECONDS_PER_DAY;
	return {
		hour: Math.floor(wrapped / SECONDS_PER_HOUR),
		minute: Math.floor(wrapped % SECONDS_PER_HOUR / 60),
		second: wrapped % 60
	};
}
/** Seconds since midnight of an ISO time, or null when it is not one. */
function isoTimeSeconds(iso) {
	const t = parseIsoTime(iso);
	return t ? timeToSeconds(t) : null;
}
/** Compares two ISO times by their seconds (`14:30` equals `14:30:00`); a malformed one sorts first. */
const compareIsoTime = (a, b) => (isoTimeSeconds(a) ?? -1) - (isoTimeSeconds(b) ?? -1);
/** The time precision of a granularity; `day` has none. */
const granularityPrecision = (g) => g === "day" ? null : g;
/** Formats seconds since midnight as an ISO time of `precision` (`second` writes `:ss`). */
const secondsToIsoTime = (s, precision = "minute") => toIsoTime(secondsToTime(s), precision === "second");
/** A step clamped to a whole number from 1 to `max` (a step of 0 or 90 makes no grid). */
const cleanStep = (step, max) => Math.min(max, Math.max(1, Math.floor(step ?? 1)));
/** The seconds between two neighbouring times on the grid of `precision` and `steps` (an hour, `minuteStep` minutes or `secondStep` seconds). */
function gridSeconds(precision, steps = {}) {
	if (precision === "hour") return SECONDS_PER_HOUR;
	if (precision === "minute") return cleanStep(steps.minuteStep, 60) * 60;
	return cleanStep(steps.secondStep, 60);
}
/** True when `iso` sits on the grid: its minute a multiple of `minuteStep`, its second of `secondStep`, nothing finer than `precision`. */
function onTimeGrid(iso, precision, steps = {}) {
	const t = parseIsoTime(iso);
	if (!t) return false;
	if (precision === "hour") return t.minute === 0 && t.second === 0;
	const minuteOk = t.minute % cleanStep(steps.minuteStep, 60) === 0;
	if (precision === "minute") return minuteOk && t.second === 0;
	return minuteOk && t.second % cleanStep(steps.secondStep, 60) === 0;
}
/** Rounds a time down onto the grid ("Now" at 14:37 with 15-minute steps is 14:30). */
function snapTimeDown(iso, precision, steps = {}) {
	const t = parseIsoTime(iso);
	if (!t) return null;
	const minuteStep = cleanStep(steps.minuteStep, 60);
	const secondStep = cleanStep(steps.secondStep, 60);
	const minute = precision === "hour" ? 0 : t.minute - t.minute % minuteStep;
	const second = precision === "second" ? t.second - t.second % secondStep : 0;
	return toIsoTime({
		hour: t.hour,
		minute,
		second
	}, precision === "second");
}
/**
* Every time from `min` to `max` (inclusive) every `stepSeconds`, as ISO times
* of `precision`: the list a time panel offers (a bound off the grid is
* rounded inward). A floating wall time has every one of them on every day, a
* DST day included (see `zonedDayTimes` for the times a zone actually has).
*/
function timeGrid(stepSeconds, precision = "minute", min, max) {
	const step = Math.max(1, Math.floor(stepSeconds));
	const lo = isoTimeSeconds(min) ?? 0;
	const hi = isoTimeSeconds(max) ?? 86399;
	const out = [];
	for (let s = Math.ceil(lo / step) * step; s <= hi; s += step) out.push(secondsToIsoTime(s, precision));
	return out;
}
/** The values one column of a time panel offers: hours (0–23, or 12, 1–11 on a 12-hour clock), minutes or seconds on their step. */
function timeColumnValues(unit, hourCycle, steps = {}) {
	if (unit === "hour") return hourCycle === 12 ? [HALF_DAY_HOURS, ...Array.from({ length: 11 }, (_, i) => i + 1)] : Array.from({ length: HOURS_PER_DAY }, (_, i) => i);
	const step = cleanStep(unit === "minute" ? steps.minuteStep : steps.secondStep, 60);
	return Array.from({ length: Math.ceil(60 / step) }, (_, i) => i * step);
}
/** A 24-hour hour from a 12-hour clock's hour (12, 1–11) and day period (0 AM, 1 PM). */
const hourFrom12 = (hour12, dayPeriod) => hour12 % HALF_DAY_HOURS + (dayPeriod === 1 ? HALF_DAY_HOURS : 0);
/** The day period of a 24-hour hour: 0 before noon, 1 from noon. */
const dayPeriodOf = (hour) => hour >= HALF_DAY_HOURS ? 1 : 0;
/**
* A time range's length in seconds. With `overnight`, an end before the start
* runs past midnight (a 22:00–06:00 night shift is 8 hours); without it such a
* range is negative, which the picker treats as backwards.
*/
function timeRangeSeconds(start, end, overnight = false) {
	const s = isoTimeSeconds(start);
	const e = isoTimeSeconds(end);
	if (s === null || e === null) return null;
	const diff = e - s;
	return overnight && diff < 0 ? diff + SECONDS_PER_DAY : diff;
}
/** The built-in time presets' ids. */
const TIME_PRESET_IDS = [
	"now",
	"noon",
	"end-of-day"
];
/** The last time on the grid of the day (23:59, 23:59:59, or 23:45 with 15-minute steps). */
function endOfDayTime(precision, steps = {}) {
	const step = gridSeconds(precision, steps);
	return secondsToIsoTime(Math.floor(86399 / step) * step, precision);
}
/** Now (today), noon and the end of the day, each on the panel's grid. */
const DEFAULT_TIME_PRESETS = [
	{
		id: "now",
		today: true,
		resolve: ({ now, precision, steps }) => snapTimeDown(now, precision, steps) ?? now
	},
	{
		id: "noon",
		resolve: ({ precision }) => toIsoTime(NOON, precision === "second")
	},
	{
		id: "end-of-day",
		resolve: ({ precision, steps }) => endOfDayTime(precision, steps)
	}
];
/** The host clock's wall time as `HH:mm:ss` (in `timeZone` when given). */
function nowIsoTime(timeZone, now = /* @__PURE__ */ new Date()) {
	const parts = new Intl.DateTimeFormat("en-US", {
		timeZone,
		hourCycle: "h23",
		hour: "2-digit",
		minute: "2-digit",
		second: "2-digit"
	}).formatToParts(now);
	const get = (type) => Number(parts.find((p) => p.type === type)?.value ?? 0) % (type === "hour" ? HOURS_PER_DAY : 60);
	return toIsoTime({
		hour: get("hour"),
		minute: get("minute"),
		second: get("second")
	}, true);
}
/**
* Formats a time with Intl ("2:30 PM", "14:30", "2:30:15 PM" with seconds). An
* hour-precision time keeps its minutes ("2:00 PM", "14:00"): a 24-hour "14"
* alone does not read as a time. A 24-hour clock pads the hour ("09:00", as
* the segments and the columns write it); a 12-hour one does not ("9:00 AM").
*/
function formatTimeAt(iso, precision, locale, hourCycle) {
	const t = parseIsoTime(iso);
	if (!t) return "";
	const opts = {
		hour: (hourCycle ?? localeHourCycle(locale)) === 24 ? "2-digit" : "numeric",
		minute: "2-digit",
		second: precision === "second" ? "2-digit" : void 0,
		timeZone: "UTC"
	};
	if (hourCycle !== void 0) opts.hour12 = hourCycle === 12;
	return new Intl.DateTimeFormat(locale, opts).format(new Date(Date.UTC(2e3, 0, 1, t.hour, t.minute, t.second)));
}
/** A boolean `hour12` (the older props) as an hour cycle; undefined stays the locale's. */
const hourCycleOf = (hour12) => hour12 === void 0 ? void 0 : hour12 ? 12 : 24;
/** The hour cycle a locale shows when none is forced. */
const localeHourCycle = (locale) => localeUses12Hour(locale) ? 12 : 24;
//#endregion
export { DEFAULT_TIME_PRESETS, SECONDS_PER_DAY, SECONDS_PER_HOUR, SECONDS_PER_MINUTE, TIME_GRANULARITIES, TIME_PRESET_IDS, TIME_UNITS, compareIsoTime, dayPeriodOf, endOfDayTime, formatIsoDateTime, formatIsoTime, formatTimeAt, granularityPrecision, gridSeconds, hourCycleOf, hourFrom12, isoTimeSeconds, joinDateTime, localeHourCycle, localeUses12Hour, minutesToTime, nearestSlot, nowIsoTime, onTimeGrid, parseIsoTime, secondsToIsoTime, secondsToTime, snapTimeDown, splitDateTime, timeColumnValues, timeGrid, timeRangeSeconds, timeSlots, timeToMinutes, timeToSeconds, toIsoTime };
