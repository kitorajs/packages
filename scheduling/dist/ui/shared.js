"use client";
import { addDays, addMinutes } from "../core/time.js";
import { intlFormatter } from "../core/format.js";
import { useMemo } from "react";
import { useDefaultLocale } from "@kitora/primitives/react";
import { directionOf } from "@kitora/keyboard/roving";
//#region src/ui/shared.tsx
/** The formatter a view uses: the one passed in, else the Intl default for its locale and clock. */
function useViewFormatter(props) {
	const { formatter, hour12 } = props;
	const locale = useDefaultLocale(props.locale);
	return useMemo(() => formatter ?? intlFormatter({
		locale,
		hour12
	}), [
		formatter,
		locale,
		hour12
	]);
}
/** Applies a drag preview to the list the view lays out, so the dragged event re-flows live. */
function withPreview(occurrences, preview) {
	if (!preview) return [...occurrences];
	return occurrences.map((o) => o.key === preview.key ? {
		...o,
		start: preview.start,
		end: preview.end,
		event: preview.resourceId === void 0 ? o.event : {
			...o.event,
			resourceId: preview.resourceId
		}
	} : o);
}
/** An occurrence's time range as text ("9:00 AM – 10:00 AM"), or "All day". */
function formatTimeRange(o, fmt) {
	if (o.allDay) return "All day";
	return `${fmt.time(o.start)} – ${fmt.time(o.end)}`;
}
/** Screen-reader name for an event: "Design review, 9:00 AM – 10:00 AM, Thursday, October 15". */
function eventLabel(o, fmt) {
	const parts = [
		o.event.title || "(No title)",
		formatTimeRange(o, fmt),
		fmt.longDate(o.start)
	];
	if (o.event.location) parts.push(o.event.location);
	if (o.recurring) parts.push("repeats");
	return parts.join(", ");
}
/**
* Alt+↑/↓ moves a timed event by the snap, Alt+Shift+↑/↓ resizes its end, Alt+←/→ moves by a day (in the reading
* direction: Alt+← moves a day later in right-to-left text, as React Aria's calendar does),
* Enter opens it, Delete removes it. Returns true when the key was handled.
*/
function handleEventKey(e, o, step, props) {
	if (e.key === "Enter" || e.key === " ") {
		props.onEventClick?.(o);
		return true;
	}
	if ((e.key === "Delete" || e.key === "Backspace") && props.onEventDelete && !o.event.readOnly) {
		props.onEventDelete(o);
		return true;
	}
	if (!e.altKey || o.event.readOnly || !props.onEventChange) return false;
	let start = o.start;
	let end = o.end;
	if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
		const days = e.key === (directionOf(e.currentTarget) === "rtl" ? "ArrowLeft" : "ArrowRight") ? 1 : -1;
		start = addDays(start, days);
		end = addDays(end, days);
	} else if ((e.key === "ArrowUp" || e.key === "ArrowDown") && step.vertical) {
		const delta = e.key === "ArrowUp" ? -step.minutes : step.minutes;
		if (e.shiftKey) end = new Date(Math.max(addMinutes(end, delta).getTime(), addMinutes(start, step.minutes).getTime()));
		else {
			start = addMinutes(start, delta);
			end = addMinutes(end, delta);
		}
	} else return false;
	props.onEventChange({
		occurrence: o,
		kind: "keyboard",
		start,
		end,
		allDay: o.allDay
	});
	return true;
}
//#endregion
export { eventLabel, formatTimeRange, handleEventKey, useViewFormatter, withPreview };
