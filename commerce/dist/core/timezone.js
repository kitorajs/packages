import { addDays, daysInMonth, isoDateAt, offsetMinutesAt, offsetString, parseIsoDate, toIsoDate, wallClockAt, weekdayOf, zonedDateTimeToEpoch } from "@kitora/pickers/core";
//#region src/core/timezone.ts
const DAYS_IN_WEEK = 7;
/** Noon UTC: a plain date formatted at noon reads as that date in every zone Intl might apply. */
const NOON_UTC_HOUR = 12;
/** The wall-clock reading of `epoch` in `timeZone`. */
function wallTime(epoch, timeZone) {
	const w = wallClockAt(epoch, timeZone);
	const date = toIsoDate(w);
	return {
		year: w.year,
		month: w.month,
		day: w.day,
		hour: w.hour,
		minute: w.minute,
		weekday: weekdayOf(date)
	};
}
/** Minutes the zone is ahead of UTC at `epoch` (−300 for New York in winter). */
function zoneOffsetMinutes(epoch, timeZone) {
	return offsetMinutesAt(epoch, timeZone);
}
/** The instant a wall-clock time happens in `timeZone`: a time skipped by DST moves forward by the gap, a repeated one takes the earlier instant (the pickers zone core's `compatible` rule). */
function zonedToEpoch(date, minutesOfDay, timeZone) {
	return zonedDateTimeToEpoch(date, minutesOfDay, timeZone);
}
/** `[year, month, day]` of a plain date; a malformed one reads as 1970-01-01 (booking's dates come from its own grid, never from input). */
function parseIsoDate$1(date) {
	const d = parseIsoDate(date);
	return d ? [
		d.year,
		d.month,
		d.day
	] : [
		1970,
		1,
		1
	];
}
/** A plain date from its year, month (1–12) and day. */
function isoDate(year, month, day) {
	return toIsoDate({
		year,
		month,
		day
	});
}
/** The calendar date of an instant in a zone. */
function isoDateIn(epoch, timeZone) {
	return isoDateAt(epoch, timeZone);
}
/** Shift a calendar date by whole days. */
function addDays$1(date, days) {
	return addDays(date, days);
}
/** The weekday of a plain date, 0 = Sunday. */
function weekdayOf$1(date) {
	return weekdayOf(date);
}
/** Every date of a month, as a calendar grid starting on `weekStartsOn` (null = padding cell). */
function monthGrid(year, month, weekStartsOn = 0) {
	const lead = (weekdayOf(isoDate(year, month, 1)) - weekStartsOn + DAYS_IN_WEEK) % DAYS_IN_WEEK;
	const cells = Array.from({ length: lead }, () => null);
	for (let d = 1; d <= daysInMonth(year, month); d++) cells.push(isoDate(year, month, d));
	while (cells.length % DAYS_IN_WEEK !== 0) cells.push(null);
	return cells;
}
/** "GMT−05:00"-style label for a zone at an instant. */
function offsetLabel(epoch, timeZone) {
	const off = offsetMinutesAt(epoch, timeZone);
	return `GMT${offsetString(off).replace("-", "−")}`;
}
const formatCache = /* @__PURE__ */ new Map();
/** Format an instant in a zone with Intl options (cached per locale + zone + options). */
function formatInZone(epoch, timeZone, options, locale) {
	const key = `${locale ?? ""}|${timeZone}|${JSON.stringify(options)}`;
	let f = formatCache.get(key);
	if (!f) {
		f = new Intl.DateTimeFormat(locale, {
			...options,
			timeZone
		});
		formatCache.set(key, f);
	}
	return f.format(new Date(epoch));
}
/** Format a calendar date (no zone involved): "Tuesday, March 4". */
function formatIsoDate(date, options, locale) {
	const [y, m, d] = parseIsoDate$1(date);
	return formatInZone(Date.UTC(y, m - 1, d, NOON_UTC_HOUR), "UTC", options, locale);
}
//#endregion
export { addDays$1 as addDays, formatInZone, formatIsoDate, isoDate, isoDateIn, monthGrid, offsetLabel, parseIsoDate$1 as parseIsoDate, wallTime, weekdayOf$1 as weekdayOf, zoneOffsetMinutes, zonedToEpoch };
