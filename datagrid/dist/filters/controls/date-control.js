"use client";
import { fromCalendarDay, toCalendarDay } from "./calendar-day.js";
import { jsx } from "react/jsx-runtime";
import { Calendar } from "@kitora/pickers/ui";
//#region src/filters/controls/date-control.tsx
/**
* Single-date filter — picks a calendar day. The value stays what it has
* always been (the pill label, saved views and every `toWhere` read it):
* local midnight of the picked day as a full ISO timestamp
* (`new Date(y, m, d).toISOString()`), not the calendar's `YYYY-MM-DD`.
*/
function DateControl({ value, onChange, onCommit }) {
	return /* @__PURE__ */ jsx(Calendar, {
		mode: "single",
		value: toCalendarDay(value),
		onChange: (day) => {
			const iso = fromCalendarDay(day);
			onChange(iso);
			onCommit?.(iso);
		},
		autoFocus: true
	});
}
//#endregion
export { DateControl };
