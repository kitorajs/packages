import { addDays, daysInMonth } from "./date.js";
import { SECONDS_PER_DAY, secondsToTime, toIsoTime } from "./time.js";
//#region src/core/zone.ts
const MS_PER_SECOND = 1e3;
const MS_PER_MINUTE = 6e4;
const MS_PER_DAY = 864e5;
const MINUTES_PER_HOUR = 60;
const HOURS_PER_DAY = 24;
const MONTHS_PER_YEAR = 12;
const MAX_MINUTE = 59;
const MAX_SECOND = 59;
/** Digits of a millisecond fraction; a longer fraction (micro-, nanoseconds) is truncated to it. */
const MS_DIGITS = 3;
/** How a wall time that a DST change skips or repeats picks its instant (Temporal's `disambiguation` option). */
const DISAMBIGUATIONS = [
	"compatible",
	"earlier",
	"later",
	"reject"
];
/** Temporal's default: forward through a gap, the earlier of two repeated instants. */
const DEFAULT_DISAMBIGUATION = "compatible";
const pad = (n, width = 2) => String(n).padStart(width, "0");
const FORMATTERS = /* @__PURE__ */ new Map();
/** One cached en-US h23 formatter per zone: the parts it gives are plain ASCII digits. Throws a RangeError for a zone the engine does not know. */
function partsFormatter(zone) {
	let f = FORMATTERS.get(zone);
	if (!f) {
		f = new Intl.DateTimeFormat("en-US", {
			timeZone: zone,
			hourCycle: "h23",
			year: "numeric",
			month: "numeric",
			day: "numeric",
			hour: "numeric",
			minute: "numeric",
			second: "numeric"
		});
		FORMATTERS.set(zone, f);
	}
	return f;
}
/** `UTC+05:30`, `GMT-4`, `utc+5:30`, `+05:30`, `+0530`, `-04`: an optional UTC/GMT prefix, a sign, hours and optional minutes. */
const FIXED_OFFSET = /^(?:utc|gmt)?\s*([+\-−])(\d{1,2})(?::?(\d{2}))?$/i;
/** The widest offset ECMA-402 allows (just under a day): ±23:59. */
const MAX_OFFSET_MINUTES = 1439;
/** A fixed-offset zone's offset in minutes (`UTC+05:30` → 330, `-04:00` → -240); `null` for an IANA id or a malformed offset. */
function fixedOffsetMinutes(zone) {
	const m = FIXED_OFFSET.exec(zone.trim());
	if (!m) return null;
	const hours = Number(m[2]);
	const minutes = m[3] === void 0 ? 0 : Number(m[3]);
	if (minutes > MAX_MINUTE) return null;
	const size = hours * MINUTES_PER_HOUR + minutes;
	if (size > MAX_OFFSET_MINUTES) return null;
	return m[1] === "+" ? size : -size;
}
/** True for a fixed-offset zone in any accepted spelling. */
const isFixedOffsetZone = (zone) => fixedOffsetMinutes(zone) !== null;
/**
* The id a zone is stored and compared under: a fixed offset in any spelling
* becomes `±HH:MM` (`UTC+05:30` → `+05:30`, `GMT-4` → `-04:00`); an IANA id is
* kept as given (`canonicalZone` in timezone.ts renames legacy ids).
*/
function normalizeTimeZone(zone) {
	const fixed = fixedOffsetMinutes(zone);
	return fixed === null ? zone.trim() : offsetString(fixed);
}
/** The wall clock in `zone` at the instant `epochMs`. */
function wallClockAt(epochMs, zone) {
	const fixed = fixedOffsetMinutes(zone);
	if (fixed !== null) return utcWallClock(epochMs + fixed * MS_PER_MINUTE);
	const out = {
		year: 0,
		month: 0,
		day: 0,
		hour: 0,
		minute: 0,
		second: 0
	};
	for (const p of partsFormatter(zone).formatToParts(new Date(epochMs))) if (p.type === "year" || p.type === "month" || p.type === "day" || p.type === "hour" || p.type === "minute" || p.type === "second") out[p.type] = Number(p.value);
	return {
		...out,
		hour: out.hour % HOURS_PER_DAY,
		millisecond: (epochMs % MS_PER_SECOND + MS_PER_SECOND) % MS_PER_SECOND
	};
}
/** A wall clock read as if it were UTC, in epoch milliseconds: the number every offset is measured against. */
function wallAsUtc(w) {
	return Date.UTC(w.year, w.month - 1, w.day, w.hour ?? 0, w.minute ?? 0, w.second ?? 0, w.millisecond ?? 0);
}
/** `zone`'s exact offset in milliseconds at `epochMs` (seconds matter before 1900: New York's local mean time was -4:56:02). */
function offsetMsAt(epochMs, zone) {
	return wallAsUtc(wallClockAt(epochMs, zone)) - epochMs;
}
/** `zone`'s offset from UTC in whole minutes at the instant `epochMs` (Asia/Kolkata 330, New York -300 in winter, -240 in summer). */
function offsetMinutesAt(epochMs, zone) {
	return Math.round(offsetMsAt(epochMs, zone) / MS_PER_MINUTE);
}
/**
* Every instant at which the wall clock in `zone` reads `wall`, without
* choosing. Like Temporal's `getPossibleInstantsFor`: the offsets a day before
* and a day after bracket any change, and each one that reads back as `wall`
* is an answer. A picker uses it to warn "this time happens twice".
*/
function inspectWallTime(wall, zone) {
	const target = wallAsUtc(wall);
	const before = offsetMsAt(target - MS_PER_DAY, zone);
	const after = offsetMsAt(target + MS_PER_DAY, zone);
	const instants = [.../* @__PURE__ */ new Set([target - before, target - after])].toSorted((a, b) => a - b).filter((c) => wallAsUtc(wallClockAt(c, zone)) === target);
	return {
		kind: instants.length === 0 ? "gap" : instants.length > 1 ? "overlap" : "exact",
		instants,
		offsetBefore: Math.round(before / MS_PER_MINUTE),
		offsetAfter: Math.round(after / MS_PER_MINUTE)
	};
}
/** Thrown by `wallClockToEpoch` (and the helpers on it) under `disambiguation: "reject"` for a wall time that is not exactly one instant. */
var ZoneDisambiguationError = class extends Error {
	code;
	zone;
	/** The possible instants: none for a skipped time, two for a repeated one. */
	instants;
	constructor(code, zone, instants) {
		super(code === "skipped-time" ? `pickers: the wall time does not exist in ${zone} (a DST gap skips it)` : `pickers: the wall time happens twice in ${zone} (a DST overlap repeats it)`);
		this.name = "ZoneDisambiguationError";
		this.code = code;
		this.zone = zone;
		this.instants = instants;
	}
};
/**
* The instant at which the wall clock in `zone` reads `wall`, in epoch
* milliseconds; `disambiguation` picks one when DST skips or repeats it (see
* the file header). The ONE conversion: every kit's zoned-to-instant helper calls it.
*/
function wallClockToEpoch(wall, zone, disambiguation = DEFAULT_DISAMBIGUATION) {
	const r = inspectWallTime(wall, zone);
	const [first, second] = r.instants;
	if (first !== void 0) {
		if (second === void 0) return first;
		if (disambiguation === "reject") throw new ZoneDisambiguationError("repeated-time", zone, r.instants);
		return disambiguation === "later" ? second : first;
	}
	if (disambiguation === "reject") throw new ZoneDisambiguationError("skipped-time", zone, r.instants);
	const target = wallAsUtc(wall);
	return target - offsetMsAt(target + (disambiguation === "earlier" ? MS_PER_DAY : -864e5), zone);
}
/** `330` → `"+05:30"`, `-240` → `"-04:00"`, `0` → `"+00:00"`: the offset part of an ISO string. */
function offsetString(minutes) {
	const whole = Math.round(minutes);
	const abs = Math.abs(whole);
	return `${whole < 0 ? "-" : "+"}${pad(Math.floor(abs / MINUTES_PER_HOUR))}:${pad(abs % MINUTES_PER_HOUR)}`;
}
/** `2026-07-01T09:30:00`, with `.250` only when the milliseconds are not zero (Temporal prints the same). */
function formatWallClock(w) {
	const fraction = w.millisecond ? `.${pad(w.millisecond, MS_DIGITS)}` : "";
	return `${pad(w.year, 4)}-${pad(w.month)}-${pad(w.day)}T${pad(w.hour)}:${pad(w.minute)}:${pad(w.second)}${fraction}`;
}
/** The UTC wall clock of an epoch (what a fixed offset reads after shifting the epoch by it). */
function utcWallClock(epochMs) {
	const d = new Date(epochMs);
	return {
		year: d.getUTCFullYear(),
		month: d.getUTCMonth() + 1,
		day: d.getUTCDate(),
		hour: d.getUTCHours(),
		minute: d.getUTCMinutes(),
		second: d.getUTCSeconds(),
		millisecond: d.getUTCMilliseconds()
	};
}
/** An instant as `2026-11-11T19:30:00Z` (no `.000`, unlike `Date#toISOString`). */
function formatInstant(epochMs) {
	return `${formatWallClock(utcWallClock(epochMs))}Z`;
}
/** An instant as the wall time in `zone` with that moment's offset: `2026-07-01T09:30:00-04:00` (the form kit's stored date-time). */
function formatOffsetDateTime(epochMs, zone) {
	return `${formatWallClock(wallClockAt(epochMs, zone))}${offsetString(offsetMinutesAt(epochMs, zone))}`;
}
/** An instant in `zone` as RFC 9557: `2026-11-11T14:30:00-05:00[America/New_York]`. */
function formatZoned(epochMs, zone) {
	return `${formatOffsetDateTime(epochMs, zone)}[${normalizeTimeZone(zone)}]`;
}
const DATE_TIME = /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:[.,](\d{1,9}))?)?(?:(Z)|([+\-−])(\d{2}):?(\d{2}))?(?:\[!?([^\]=]+)\])?(?:\[!?[^\]=]+=[^\]]*\])*$/i;
/** Splits an ISO date-time (`2026-07-01T09:30`, `…:00Z`, `…-04:00`, `…-04:00[America/New_York]`); `null` when malformed or impossible (Feb 30, 24:00). */
function parseDateTime(text) {
	const m = DATE_TIME.exec(text.trim());
	if (!m) return null;
	const [year, month, day, hour, minute] = [
		m[1],
		m[2],
		m[3],
		m[4],
		m[5]
	].map(Number);
	const second = m[6] === void 0 ? 0 : Number(m[6]);
	const millisecond = m[7] === void 0 ? 0 : Number(m[7].slice(0, MS_DIGITS).padEnd(MS_DIGITS, "0"));
	if (year === void 0 || month === void 0 || day === void 0 || hour === void 0 || minute === void 0) return null;
	if (month < 1 || month > MONTHS_PER_YEAR || day < 1 || day > daysInMonth(year, month) || hour >= HOURS_PER_DAY || minute > MAX_MINUTE || second > MAX_SECOND) return null;
	let offsetMinutes = null;
	if (m[8]) offsetMinutes = 0;
	else if (m[9]) {
		const size = Number(m[10]) * MINUTES_PER_HOUR + Number(m[11]);
		offsetMinutes = m[9] === "+" ? size : -size;
	}
	return {
		wall: {
			year,
			month,
			day,
			hour,
			minute,
			second,
			millisecond
		},
		offsetMinutes,
		zone: m[12] ?? null
	};
}
/**
* Any stored date-time string to epoch milliseconds; `null` when it cannot
* name one instant. An offset (`Z`, `-04:00`) is exact. With a zone too, the
* offset must be one the zone uses at that instant (Temporal's `offset:
* "reject"`). A zone and no offset is resolved with `disambiguation`, and a
* floating wall time needs `options.timeZone`. A `reject` refusal or an
* unknown zone also gives `null`.
*/
function parseToEpoch(text, options = {}) {
	const p = parseDateTime(text);
	if (!p) return null;
	const zone = p.zone ?? options.timeZone ?? null;
	try {
		if (p.offsetMinutes !== null) {
			const epoch = wallAsUtc(p.wall) - p.offsetMinutes * MS_PER_MINUTE;
			return p.zone !== null && offsetMinutesAt(epoch, p.zone) !== p.offsetMinutes ? null : epoch;
		}
		return zone === null ? null : wallClockToEpoch(p.wall, zone, options.disambiguation);
	} catch (error) {
		if (error instanceof ZoneDisambiguationError || error instanceof RangeError) return null;
		throw error;
	}
}
/** A plain date and a time of day in `zone` to epoch milliseconds: `zonedDateTimeToEpoch("2026-03-08", 150, "America/New_York")` is 03:30 EDT. `minutes` may pass 1440 (the next day). `NaN` for a malformed date. */
function zonedDateTimeToEpoch(date, minutes, zone, disambiguation = DEFAULT_DISAMBIGUATION) {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
	if (!m) return NaN;
	return wallClockToEpoch({
		year: Number(m[1]),
		month: Number(m[2]),
		day: Number(m[3]),
		minute: minutes
	}, zone, disambiguation);
}
/** The calendar date (`YYYY-MM-DD`) in `zone` at the instant `epochMs`. */
function isoDateAt(epochMs, zone) {
	const w = wallClockAt(epochMs, zone);
	return `${pad(w.year, 4)}-${pad(w.month)}-${pad(w.day)}`;
}
/**
* The wall times `zone` really has on `date`, every `stepSeconds` on the wall
* grid, in instant order: a spring-forward day leaves out
* the times its gap skips (New York 2026-03-08 has no 02:00–02:59, so 23
* hours of times), a fall-back day lists the repeated hour twice, earlier
* pass first (New York 2026-11-01 has 01:00–01:59 at -04:00 and again at
* -05:00, so 25 hours). A floating wall time has no zone and so every time
* (`timeGrid`). The conversion is the one in this file.
*/
function zonedDayTimes(date, zone, stepSeconds, withSeconds = false) {
	const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
	if (!m) return [];
	const day = {
		year: Number(m[1]),
		month: Number(m[2]),
		day: Number(m[3])
	};
	const step = Math.max(1, Math.floor(stepSeconds));
	const midnight = wallAsUtc(day);
	const offsetBefore = offsetMsAt(midnight - MS_PER_DAY, zone);
	const steady = offsetBefore === offsetMsAt(midnight + 2 * MS_PER_DAY, zone);
	const out = [];
	for (let s = 0; s < SECONDS_PER_DAY; s += step) {
		const t = secondsToTime(s);
		const time = toIsoTime(t, withSeconds);
		const wall = {
			...day,
			hour: t.hour,
			minute: t.minute,
			second: t.second
		};
		if (steady) {
			out.push({
				time,
				epochMs: wallAsUtc(wall) - offsetBefore,
				offsetMinutes: Math.round(offsetBefore / MS_PER_MINUTE),
				occurrence: "only"
			});
			continue;
		}
		const { instants } = inspectWallTime(wall, zone);
		instants.forEach((epochMs, i) => out.push({
			time,
			epochMs,
			offsetMinutes: offsetMinutesAt(epochMs, zone),
			occurrence: instants.length === 1 ? "only" : i === 0 ? "earlier" : "later"
		}));
	}
	return out.toSorted((a, b) => a.epochMs - b.epochMs);
}
/** How long `date` is in `zone`, in hours: 24 on most days, 23 on a spring-forward day, 25 on a fall-back one (30-minute zones give 23.5 or 24.5). */
function zonedDayHours(date, zone) {
	const start = zonedDateTimeToEpoch(date, 0, zone);
	return (zonedDateTimeToEpoch(addDays(date, 1), 0, zone) - start) / (MS_PER_DAY / HOURS_PER_DAY);
}
/** An `IsoZoned` value as a `Temporal.ZonedDateTime` (the strings are the same, so this is `from`). */
function toTemporalZoned(value, temporal) {
	return temporal.ZonedDateTime.from(value);
}
/** An `IsoInstant` (or an offset string) as a `Temporal.Instant`. */
function toTemporalInstant(value, temporal) {
	return temporal.Instant.from(value);
}
/** A `Temporal.ZonedDateTime` or `Temporal.Instant` back to our string (`toString()` prints RFC 9557 or the `Z` form). */
function fromTemporal(value) {
	return value.toString();
}
//#endregion
export { DEFAULT_DISAMBIGUATION, DISAMBIGUATIONS, ZoneDisambiguationError, fixedOffsetMinutes, formatInstant, formatOffsetDateTime, formatWallClock, formatZoned, fromTemporal, inspectWallTime, isFixedOffsetZone, isoDateAt, normalizeTimeZone, offsetMinutesAt, offsetString, parseDateTime, parseToEpoch, toTemporalInstant, toTemporalZoned, wallClockAt, wallClockToEpoch, zonedDateTimeToEpoch, zonedDayHours, zonedDayTimes };
