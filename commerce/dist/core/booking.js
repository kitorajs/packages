import { isoDate, parseIsoDate as parseIsoDate$1 } from "./timezone.js";
import { DEFAULT_DURATIONS, DEFAULT_STEP_CAP, MAX_AUTO_MONTHS, SLOT_DAY_PARTS, availableDates, firstSlotPageStep, hm, slotsForDay, weeklyHours, windowsOn } from "@kitora/pickers/core";
//#region src/core/booking.ts
/** The month a date falls in. */
function monthOf(date) {
	const [year, month] = parseIsoDate$1(date);
	return {
		year,
		month
	};
}
/** `month` moved by `delta` months (negative goes back), rolling the year. */
function addMonths(month, delta) {
	const index = month.year * 12 + (month.month - 1) + delta;
	return {
		year: Math.floor(index / 12),
		month: (index % 12 + 12) % 12 + 1
	};
}
/** Whole months from `from` to `to` (negative when `to` is earlier). */
function monthsBetween(from, to) {
	return to.year * 12 + to.month - (from.year * 12 + from.month);
}
/** The first day of a month as an ISO date. */
function firstOfMonth(month) {
	return isoDate(month.year, month.month, 1);
}
/**
* One step of the opening-month search in booking months: the pickers core's
* `firstSlotPageStep` on month pages (stay on a month with a bookable day, page
* forward one, or go back to the current month once the next one passes the
* horizon or `MAX_AUTO_MONTHS`).
*/
function openingMonthStep(input) {
	const { shown, hasBookableDay, today, now, timeZone, horizonDays } = input;
	if (hasBookableDay) return {
		month: shown,
		done: true
	};
	const step = firstSlotPageStep({
		shown: firstOfMonth(shown),
		hasSlot: false,
		home: firstOfMonth(monthOf(today)),
		unit: "month",
		weekStart: 0,
		today,
		now,
		timeZone,
		horizonDays
	});
	return {
		month: monthOf(step.page),
		done: step.done
	};
}
/** The English names of the pickers core's day parts (the slot list's groups take theirs from the pickers catalog). */
const DAY_PART_LABELS = {
	morning: "Morning",
	afternoon: "Afternoon",
	evening: "Evening"
};
/** Morning / afternoon / evening by the viewer's local hour, for a grouped grid. */
const DAY_PARTS = SLOT_DAY_PARTS.map((p) => ({
	...p,
	label: DAY_PART_LABELS[p.id]
}));
//#endregion
export { DAY_PARTS, DEFAULT_DURATIONS, DEFAULT_STEP_CAP, MAX_AUTO_MONTHS, addMonths, availableDates, firstOfMonth, hm, monthOf, monthsBetween, openingMonthStep, slotsForDay, weeklyHours, windowsOn };
