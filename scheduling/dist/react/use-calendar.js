"use client";
import { startOfDay } from "../core/time.js";
import { toZoned } from "../core/zone.js";
import { intlFormatter } from "../core/format.js";
import { stepDate, viewRange } from "../core/navigation.js";
import { useControllable } from "./use-controllable.js";
import { useTodayDate } from "./use-today-date.js";
import { useMemo } from "react";
import { useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
//#region src/react/use-calendar.ts
/** Calendar navigation state, controlled or uncontrolled: the view, the anchor date, its range and title, and the Previous / Today / Next steps. */
function useCalendar(options = {}) {
	const timeZone = useDefaultTimeZone(options.timeZone);
	const today = useTodayDate(timeZone);
	const [view, setView] = useControllable({
		value: options.view,
		defaultValue: options.defaultView ?? "week",
		onChange: options.onViewChange
	});
	const { onDateChange } = options;
	const [anchor, setDate] = useControllable({
		value: options.date,
		defaultValue: options.defaultDate,
		onChange: (next) => next && onDateChange?.(next),
		controlled: options.date !== void 0
	});
	const date = anchor ?? today;
	const { weekStartsOn, agendaDays, timelineDays, weekDays, formatter } = options;
	const locale = useDefaultLocale(options.locale);
	const fmt = useMemo(() => formatter ?? intlFormatter({ locale }), [formatter, locale]);
	const viewOptions = useMemo(() => ({
		weekStartsOn,
		agendaDays,
		timelineDays,
		weekDays
	}), [
		weekStartsOn,
		agendaDays,
		timelineDays,
		weekDays
	]);
	const range = useMemo(() => viewRange(view, date, viewOptions), [
		view,
		date,
		viewOptions
	]);
	return {
		view,
		date,
		range,
		timeZone,
		title: fmt.title(view, date, range),
		setView,
		setDate,
		prev: () => setDate(stepDate(view, date, -1, viewOptions)),
		next: () => setDate(stepDate(view, date, 1, viewOptions)),
		today: () => setDate(startOfDay(toZoned(/* @__PURE__ */ new Date(), timeZone)))
	};
}
//#endregion
export { useCalendar };
