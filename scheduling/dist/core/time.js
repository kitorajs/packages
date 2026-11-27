//#region src/core/time.ts
/** Milliseconds in a minute. */
const MINUTE_MS = 6e4;
/** Minutes in an hour. */
const HOUR_MINUTES = 60;
/** Minutes in a day. */
const DAY_MINUTES = 1440;
/** Milliseconds in a day (24 hours, ignoring DST). */
const DAY_MS = DAY_MINUTES * MINUTE_MS;
/** Days in a week; month grids are always whole weeks. */
const WEEK_DAYS = 7;
/** Local midnight of the day holding `d`. */
function startOfDay(d) {
	return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}
/** Adds calendar days, keeping the wall-clock time even across a DST change. */
function addDays(d, days) {
	const next = new Date(d);
	next.setDate(next.getDate() + days);
	return next;
}
/** `d` plus `minutes` of elapsed time (crossing a DST change moves the wall clock). */
function addMinutes(d, minutes) {
	return new Date(d.getTime() + minutes * MINUTE_MS);
}
/** Adds calendar months, clamping the day (Jan 31 + 1 month = Feb 28/29). */
function addMonths(d, months) {
	const target = new Date(d.getFullYear(), d.getMonth() + months, 1, d.getHours(), d.getMinutes());
	const last = daysInMonth(target.getFullYear(), target.getMonth());
	target.setDate(Math.min(d.getDate(), last));
	return target;
}
/** Days in the zero-based `month` of `year`. */
function daysInMonth(year, month) {
	return new Date(year, month + 1, 0).getDate();
}
/** Local midnight of the first day of the week holding `d`, for weeks that start on `weekStartsOn`. */
function startOfWeek(d, weekStartsOn = 1) {
	const day = startOfDay(d);
	return addDays(day, -((day.getDay() - weekStartsOn + 7) % 7));
}
/** Local midnight of the first day of the month holding `d`. */
function startOfMonth(d) {
	return new Date(d.getFullYear(), d.getMonth(), 1);
}
/** Whether `a` and `b` fall on the same local calendar day. */
function isSameDay(a, b) {
	return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}
/** Whole calendar days from a to b (b - a), immune to DST hour shifts. */
function diffDays(a, b) {
	const ua = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
	const ub = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
	return Math.round((ub - ua) / DAY_MS);
}
/** Whole minutes from `a` to `b` (b - a), rounded. */
function diffMinutes(a, b) {
	return Math.round((b.getTime() - a.getTime()) / MINUTE_MS);
}
/** Minutes since local midnight. */
function minuteOfDay(d) {
	return d.getHours() * 60 + d.getMinutes();
}
/** The same day at `minutes` past midnight. */
function atMinute(day, minutes) {
	const d = startOfDay(day);
	d.setMinutes(minutes);
	return d;
}
/** Rounds to the nearest multiple of `step` (in the same unit as `value`). */
function snap(value, step) {
	return step <= 0 ? value : Math.round(value / step) * step;
}
/** `value` limited to the range `[min, max]`. */
function clamp(value, min, max) {
	return Math.min(max, Math.max(min, value));
}
/** `count` consecutive days from `start`. */
function dayRange(start, count) {
	return Array.from({ length: count }, (_, i) => addDays(startOfDay(start), i));
}
/** The weeks a month view shows: whole weeks covering the month, as rows of seven days. */
function monthGrid(anchor, weekStartsOn = 1, fixedWeeks = true) {
	const first = startOfMonth(anchor);
	const gridStart = startOfWeek(first, weekStartsOn);
	const span = diffDays(gridStart, new Date(first.getFullYear(), first.getMonth() + 1, 0)) + 1;
	const weeks = fixedWeeks ? 6 : Math.ceil(span / 7);
	return Array.from({ length: weeks }, (_, w) => dayRange(addDays(gridStart, w * 7), 7));
}
/** Day key `YYYY-MM-DD` of a wall date, for maps and React keys. */
function dayKey(d) {
	const m = String(d.getMonth() + 1).padStart(2, "0");
	const day = String(d.getDate()).padStart(2, "0");
	return `${d.getFullYear()}-${m}-${day}`;
}
/** Do the half-open ranges [aStart, aEnd) and [bStart, bEnd) share time? */
function overlaps(aStart, aEnd, bStart, bEnd) {
	return aStart.getTime() < bEnd.getTime() && bStart.getTime() < aEnd.getTime();
}
//#endregion
export { DAY_MINUTES, DAY_MS, HOUR_MINUTES, MINUTE_MS, WEEK_DAYS, addDays, addMinutes, addMonths, atMinute, clamp, dayKey, dayRange, daysInMonth, diffDays, diffMinutes, isSameDay, minuteOfDay, monthGrid, overlaps, snap, startOfDay, startOfMonth, startOfWeek };
