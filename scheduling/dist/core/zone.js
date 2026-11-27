import { isValidTimeZone, offsetMinutesAt, wallClockAt, wallClockToEpoch } from "@kitora/pickers/core";
//#region src/core/zone.ts
/** The machine's own zone, the default display zone. */
function localTimeZone() {
	return Intl.DateTimeFormat().resolvedOptions().timeZone;
}
/** Is `timeZone` an IANA name this runtime knows? */
function isValidTimeZone$1(timeZone) {
	return isValidTimeZone(timeZone);
}
/** The zone's UTC offset at `instant`, in minutes (New York in winter: -300). */
function zoneOffset(instant, timeZone) {
	return offsetMinutesAt(instant.getTime(), timeZone);
}
/** Instant → wall time in `timeZone` (a Date whose local fields read as that zone's clock). */
function toZoned(instant, timeZone) {
	const w = wallClockAt(instant.getTime(), timeZone);
	return new Date(w.year, w.month - 1, w.day, w.hour, w.minute, w.second, w.millisecond);
}
/** Wall time in `timeZone` → the instant. */
function fromZoned(wall, timeZone) {
	const fields = {
		year: wall.getFullYear(),
		month: wall.getMonth() + 1,
		day: wall.getDate(),
		hour: wall.getHours(),
		minute: wall.getMinutes(),
		second: wall.getSeconds(),
		millisecond: wall.getMilliseconds()
	};
	return new Date(wallClockToEpoch(fields, timeZone));
}
/** Short label for a zone at an instant, e.g. "GMT+5:30" or "EST". */
function zoneLabel(instant, timeZone, locale) {
	return new Intl.DateTimeFormat(locale, {
		timeZone,
		timeZoneName: "short"
	}).formatToParts(instant).find((p) => p.type === "timeZoneName")?.value ?? timeZone;
}
//#endregion
export { fromZoned, isValidTimeZone$1 as isValidTimeZone, localTimeZone, toZoned, zoneLabel, zoneOffset };
