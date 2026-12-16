"use client";
import { addDays, dayKey, dayRange, isSameDay, startOfDay } from "../core/time.js";
import { expandEvents } from "../core/occurrences.js";
import "../core/navigation.js";
import { useNow } from "../react/use-now.js";
import { eventLabel, formatTimeRange, handleEventKey, useViewFormatter } from "./shared.js";
import { FOCUS_RING, colorOf } from "./styles.js";
import { useMemo } from "react";
import { useDefaultTimeZone } from "@kitora/primitives/react";
import { ROVING_ITEM_ATTR, useRoving } from "@kitora/keyboard/roving";
import { CalendarX2, MapPin, Repeat } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/agenda.tsx
/** A list of the coming days' events, one section per day with times, for small screens and quick scans. */
function AgendaView(props) {
	const { events, date, selectedKey, className, classNames } = props;
	const fmt = useViewFormatter(props);
	const timeZone = useDefaultTimeZone(props.timeZone);
	const count = props.days ?? 14;
	const days = useMemo(() => dayRange(date, count), [date, count]);
	const occurrences = useMemo(() => expandEvents(events, {
		start: days[0],
		end: addDays(days[days.length - 1], 1),
		timeZone
	}), [
		events,
		days,
		timeZone
	]);
	const now = useNow(timeZone, props.now);
	const { ref: listRef } = useRoving({
		orientation: "vertical",
		typeahead: false
	});
	const groups = useMemo(() => days.map((day) => ({
		day,
		items: occurrences.filter((o) => o.start < addDays(day, 1) && (o.end > day || o.start >= day && o.start.getTime() === o.end.getTime()))
	})).filter((g) => g.items.length > 0), [days, occurrences]);
	if (groups.length === 0) return /* @__PURE__ */ jsxs("div", {
		className: cn("flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-[13px] text-muted-foreground", classNames?.root, className),
		"data-sched-view": "agenda",
		children: [/* @__PURE__ */ jsx(CalendarX2, {
			className: "size-6 opacity-60",
			"aria-hidden": true
		}), /* @__PURE__ */ jsxs("span", { children: [
			"Nothing scheduled in the next ",
			count,
			" days."
		] })]
	});
	return /* @__PURE__ */ jsx("div", {
		ref: listRef,
		className: cn("h-full min-h-0 overflow-y-auto text-[13px]", classNames?.root, className),
		"data-sched-view": "agenda",
		role: "region",
		"aria-label": "Agenda",
		children: groups.map(({ day, items }) => {
			const today = isSameDay(day, now);
			return /* @__PURE__ */ jsxs("section", {
				className: "flex gap-3 border-b px-3 py-2 last:border-b-0",
				"aria-label": fmt.fullDate(day),
				children: [/* @__PURE__ */ jsxs("div", {
					className: cn("w-14 shrink-0 pt-0.5", classNames?.header),
					"data-sched-day-header": "",
					children: [/* @__PURE__ */ jsx("div", {
						className: cn("text-[18px] leading-none font-semibold tabular-nums", today && "text-primary"),
						children: day.getDate()
					}), /* @__PURE__ */ jsx("div", {
						className: "mt-0.5 text-[11px] uppercase tracking-wide text-muted-foreground",
						children: fmt.weekday(day)
					})]
				}), /* @__PURE__ */ jsx("ul", {
					className: "min-w-0 flex-1 space-y-0.5",
					children: items.map((o) => {
						const c = colorOf(o.event.color);
						const continues = !o.allDay && startOfDay(o.start) < day;
						return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("button", {
							type: "button",
							"data-sched-event": o.key,
							"aria-label": eventLabel(o, fmt),
							"aria-pressed": selectedKey === o.key,
							onClick: () => props.onEventClick?.(o),
							onKeyDown: (e) => handleEventKey(e, o, {
								minutes: 15,
								vertical: true
							}, props) && e.preventDefault(),
							[ROVING_ITEM_ATTR]: "",
							"data-selected": selectedKey === o.key ? "" : void 0,
							"data-readonly": o.event.readOnly ? "" : void 0,
							className: cn("flex h-7 w-full items-center gap-2 rounded-md px-2 text-start hover:bg-muted", FOCUS_RING, selectedKey === o.key && "bg-muted", classNames?.event, selectedKey === o.key && classNames?.selected),
							children: [
								/* @__PURE__ */ jsx("span", {
									className: cn("size-2 shrink-0 rounded-full", c.dot),
									"aria-hidden": true
								}),
								/* @__PURE__ */ jsx(TruncatedText, {
									measure: "rest",
									className: "w-32 shrink-0 text-[12px] text-muted-foreground tabular-nums",
									children: continues ? "Continues" : formatTimeRange(o, fmt)
								}),
								/* @__PURE__ */ jsx(TruncatedText, {
									measure: "rest",
									className: "font-medium",
									children: o.event.title || "(No title)"
								}),
								o.recurring ? /* @__PURE__ */ jsx(Repeat, {
									className: "size-3 shrink-0 text-muted-foreground",
									"aria-label": "Repeats"
								}) : null,
								o.event.location ? /* @__PURE__ */ jsxs("span", {
									className: "ms-auto hidden min-w-0 shrink items-center gap-1 text-[12px] text-muted-foreground sm:flex",
									children: [/* @__PURE__ */ jsx(MapPin, {
										className: "size-3 shrink-0",
										"aria-hidden": true
									}), /* @__PURE__ */ jsx(TruncatedText, {
										measure: "rest",
										children: o.event.location
									})]
								}) : null
							]
						}) }, o.key);
					})
				})]
			}, dayKey(day));
		})
	});
}
//#endregion
export { AgendaView };
