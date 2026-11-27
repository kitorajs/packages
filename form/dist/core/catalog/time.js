import { formatInstant, formatOffsetDateTime, formatZoned, isoDateAt, offsetMinutesAt, offsetString, parseIsoDate, parseToEpoch, wallClockAt, wallClockToEpoch } from "@kitora/pickers/core";
//#region src/core/catalog/time.ts
const HOURS_IN_DAY = 24;
const MINUTES_IN_HOUR = 60;
const SECONDS_IN_MINUTE = 60;
const NOON = 12;
const pad2 = (n) => String(n).padStart(2, "0");
/** `"HH:mm"` / `"HH:mm:ss"` → parts; `null` when malformed or out of range. */
function parseTime(value) {
	const m = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(String(value ?? "").trim());
	if (!m) return null;
	const h = Number(m[1]);
	const min = Number(m[2]);
	const s = m[3] === void 0 ? 0 : Number(m[3]);
	return h < HOURS_IN_DAY && min < MINUTES_IN_HOUR && s < SECONDS_IN_MINUTE ? {
		h,
		m: min,
		s
	} : null;
}
/** Canonical `"HH:mm"` (seconds only when non-zero or `withSeconds`). */
function timeString(t, withSeconds = false) {
	const base = `${pad2(t.h)}:${pad2(t.m)}`;
	return withSeconds || t.s !== 0 ? `${base}:${pad2(t.s)}` : base;
}
/** Seconds since midnight, for ordering and step math. */
const timeToSeconds = (t) => (t.h * MINUTES_IN_HOUR + t.m) * SECONDS_IN_MINUTE + t.s;
/** Negative when `a` is earlier than `b`; malformed values sort first. */
function compareTime(a, b) {
	const pa = parseTime(a);
	const pb = parseTime(b);
	return (pa ? timeToSeconds(pa) : -1) - (pb ? timeToSeconds(pb) : -1);
}
/** Display a canonical time: `"1:30 PM"` in 12-hour mode, the canonical string in 24-hour mode. `""` when malformed. */
function formatTime(value, hour12) {
	const t = parseTime(value);
	if (!t) return "";
	if (!hour12) return timeString(t);
	const suffix = t.h < NOON ? "AM" : "PM";
	return `${t.h % NOON === 0 ? NOON : t.h % NOON}:${pad2(t.m)}${t.s ? `:${pad2(t.s)}` : ""} ${suffix}`;
}
/** Whether the locale writes times on a 12-hour clock (en-US yes, en-GB / de no). */
function prefersHour12(locale) {
	return new Intl.DateTimeFormat(locale, { hour: "numeric" }).resolvedOptions().hour12 === true;
}
/** Every `step`-minute slot of the day from `min` to `max` inclusive, canonical strings (the time picker's list). */
function timeSlots(stepMinutes, min, max) {
	const lo = parseTime(min);
	const hi = parseTime(max);
	const from = lo ? lo.h * MINUTES_IN_HOUR + lo.m : 0;
	const to = hi ? hi.h * MINUTES_IN_HOUR + hi.m : 1439;
	const step = Math.max(1, Math.floor(stepMinutes));
	const out = [];
	for (let t = from; t <= to; t += step) out.push(`${pad2(Math.floor(t / MINUTES_IN_HOUR))}:${pad2(t % MINUTES_IN_HOUR)}`);
	return out;
}
/** Offset of `zone` from UTC at `instant`, in minutes (`+330` for Asia/Kolkata). Throws on an unknown zone. The pickers zone core's `offsetMinutesAt`. */
function timeZoneOffsetMinutes(zone, instant) {
	return offsetMinutesAt(instant.getTime(), zone);
}
/** `+05:30` / `-04:00` / `+00:00`. */
function formatOffset(minutes) {
	return offsetString(minutes);
}
/**
* Wall date (`YYYY-MM-DD`) + time (`HH:mm`) in `zone` → an ISO instant with the
* zone's offset at that moment (DST-aware). `undefined` when either part is
* missing or malformed. The pickers zone core resolves DST with Temporal's
* `"compatible"` rule: a time a spring-forward gap skips moves forward by the
* gap (02:30 on the New York change day is stored as `03:30:00-04:00`), a
* repeated fall-back time takes the earlier instant.
*/
function joinZoned(date, time, zone) {
	const d = parseIsoDate(date);
	const t = parseTime(time);
	if (!d || !t) return void 0;
	return formatOffsetDateTime(wallClockToEpoch({
		...d,
		hour: t.h,
		minute: t.m,
		second: t.s
	}, zone), zone);
}
/** How a `DateTimeField` stores its value: the pickers DatePicker's `zoned` and `instant` value kinds. */
const DATE_TIME_VALUE_KINDS = ["zoned", "instant"];
/**
* Any date-time a `DateTimeField` has stored (RFC 9557, an instant with `Z`, the offset form saved before value kinds,
* or a wall time read in `zone`) → the same instant in the `valueKind` shape, in `zone`; `undefined` when unparseable.
* Use it to migrate stored values, on the server or the client: `dateTimeValue("2026-07-01T09:30:00-04:00",
* "America/New_York")` is `"2026-07-01T09:30:00-04:00[America/New_York]"`.
*/
function dateTimeValue(value, zone, valueKind = "zoned") {
	const epoch = parseToEpoch(value, { timeZone: zone });
	if (epoch === null) return void 0;
	return valueKind === "instant" ? formatInstant(epoch) : formatZoned(epoch, zone);
}
/** An ISO instant (offset or `Z`, or RFC 9557 with a zone) → the wall date and time it shows in `zone`; `undefined` when unparseable. */
function splitZoned(iso, zone) {
	const epoch = parseToEpoch(iso, { timeZone: zone });
	if (epoch === null) return void 0;
	const w = wallClockAt(epoch, zone);
	return {
		date: isoDateAt(epoch, zone),
		time: timeString({
			h: w.hour,
			m: w.minute,
			s: w.second
		})
	};
}
/** The runtime's zone (`Intl` resolved), `"UTC"` when it cannot tell. */
function detectTimeZone() {
	return new Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
}
/** A small fallback list for runtimes without `Intl.supportedValuesOf` (older engines). */
const FALLBACK_ZONES = [
	"UTC",
	"America/Los_Angeles",
	"America/New_York",
	"Europe/London",
	"Europe/Berlin",
	"Asia/Kolkata",
	"Asia/Tokyo",
	"Australia/Sydney"
];
/** Every IANA zone the runtime knows, sorted by offset then name, offsets taken at `at`. */
function listTimeZones(at = /* @__PURE__ */ new Date()) {
	const zones = typeof Intl.supportedValuesOf === "function" ? Intl.supportedValuesOf("timeZone") : FALLBACK_ZONES;
	return (zones.includes("UTC") ? zones : ["UTC", ...zones]).map((zone) => {
		const offsetMinutes = timeZoneOffsetMinutes(zone, at);
		return {
			zone,
			offsetMinutes,
			offsetLabel: `UTC${formatOffset(offsetMinutes)}`
		};
	}).toSorted((a, b) => a.offsetMinutes - b.offsetMinutes || a.zone.localeCompare(b.zone));
}
/** Whether `zone` is an IANA zone this runtime accepts. */
function isTimeZone(zone) {
	if (typeof zone !== "string" || zone === "") return false;
	try {
		return new Intl.DateTimeFormat("en-US", { timeZone: zone }).resolvedOptions().timeZone !== "";
	} catch {
		return false;
	}
}
//#endregion
export { DATE_TIME_VALUE_KINDS, compareTime, dateTimeValue, detectTimeZone, formatOffset, formatTime, isTimeZone, joinZoned, listTimeZones, parseTime, prefersHour12, splitZoned, timeSlots, timeString, timeToSeconds, timeZoneOffsetMinutes };
