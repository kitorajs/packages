import { addDays, addMonths, dayRange, monthGrid, startOfDay, startOfWeek } from "./time.js";
import { intlFormatter } from "./format.js";
//#region src/core/navigation.ts
/** Days the agenda view lists when `agendaDays` is not set. */
const DEFAULT_AGENDA_DAYS = 14;
/** The days `view` shows around `date`: the month grid, the week, the day, the agenda span or the timeline span. */
function viewRange(view, date, options = {}) {
	const weekStartsOn = options.weekStartsOn ?? 1;
	let days;
	if (view === "month") days = monthGrid(date, weekStartsOn).flat();
	else if (view === "week") days = dayRange(startOfWeek(date, weekStartsOn), options.weekDays ?? 7);
	else if (view === "agenda") days = dayRange(date, options.agendaDays ?? 14);
	else if (view === "timeline") days = dayRange(date, options.timelineDays ?? 1);
	else days = [startOfDay(date)];
	return {
		start: days[0],
		end: addDays(days[days.length - 1], 1),
		days
	};
}
/** The anchor after one press of Previous (-1) or Next (+1). */
function stepDate(view, date, direction, options = {}) {
	if (view === "month") return addMonths(date, direction);
	if (view === "week") return addDays(date, 7 * direction);
	if (view === "agenda") return addDays(date, (options.agendaDays ?? 14) * direction);
	if (view === "timeline") return addDays(date, (options.timelineDays ?? 1) * direction);
	return addDays(date, direction);
}
/** "October 2026", "Oct 12 – 18, 2026", "Thursday, Oct 15, 2026" (the default formatter's title). */
function viewTitle(view, date, range, locale) {
	return intlFormatter({ locale }).title(view, date, range);
}
//#endregion
export { DEFAULT_AGENDA_DAYS, stepDate, viewRange, viewTitle };
