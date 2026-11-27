//#region src/filters/controls/calendar-day.ts
/** Two-digit zero pad for the `YYYY-MM-DD` calendar day. */
const pad2 = (n) => String(n).padStart(2, "0");
/** A stored ISO timestamp → the calendar's local `YYYY-MM-DD` day; null when empty or unparseable. */
function toCalendarDay(value) {
	if (!value) return null;
	const d = new Date(value);
	if (Number.isNaN(d.getTime())) return null;
	return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
}
/** A calendar `YYYY-MM-DD` day → that day's local midnight as a `Date`. */
function calendarDayStart(day) {
	const [y, m, d] = day.split("-").map(Number);
	return new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
}
/** A calendar day → the last millisecond of that local day (the inclusive end of a range, as the presets store it). */
function calendarDayEnd(day) {
	const end = calendarDayStart(day);
	end.setHours(23, 59, 59, 999);
	return end;
}
/** A calendar day → the stored single-date value: local midnight as `toISOString()`. */
function fromCalendarDay(day) {
	return calendarDayStart(day).toISOString();
}
/**
* A stored single-date value → the whole local day it names, for the date
* operator `eq` ("is"): "on this calendar day", not "at this instant". Uses
* the same local time zone as the date control, so the day the user clicked
* is the day that matches. The end is the day's last millisecond, inclusive,
* matching the date-range presets. Null when empty or unparseable.
*/
function dayBounds(value) {
	const day = toCalendarDay(value);
	if (day === null) return null;
	return {
		from: calendarDayStart(day).toISOString(),
		to: calendarDayEnd(day).toISOString()
	};
}
//#endregion
export { calendarDayEnd, calendarDayStart, dayBounds, fromCalendarDay, toCalendarDay };
