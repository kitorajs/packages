"use client";
import { startOfDay } from "../core/time.js";
import { fromZoned } from "../core/zone.js";
import { CALENDAR_VIEWS } from "../core/model.js";
import { useControllable } from "../react/use-controllable.js";
import { useCalendar } from "../react/use-calendar.js";
import { useCalendarShortcuts } from "../react/use-calendar-shortcuts.js";
import { useEventSource } from "../react/use-event-source.js";
import { useEventStore } from "../react/use-event-store.js";
import { useViewFormatter } from "./shared.js";
import { AgendaView } from "./agenda.js";
import { MonthView } from "./month.js";
import { ResourceTimeline } from "./timeline.js";
import { TimeGridView } from "./time-grid.js";
import { CalendarButton } from "./calendar-button.js";
import { StepButtons, ToolbarFrame, ToolbarTitle, ViewSwitcher } from "./toolbar.js";
import { createContext, useContext, useMemo, useRef } from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/calendar.tsx
const EventCalendarContext = /* @__PURE__ */ createContext(null);
/** The nearest `EventCalendar.Root`'s state, for a custom part. Throws outside a Root. */
function useEventCalendarContext() {
	const value = useContext(EventCalendarContext);
	if (!value) throw new Error("EventCalendar parts must be inside <EventCalendar.Root>");
	return value;
}
/** The root of the composable calendar: holds navigation, events, selection and loading, and shares them with `EventCalendar` parts. */
function EventCalendarRoot(props) {
	const { resources, weekDays, slotMinutes, snapMinutes, hourHeight, agendaDays, timelineDays, source, editScope, createEvent, className, children, keyboardShortcuts = true } = props;
	const views = props.views ?? CALENDAR_VIEWS.filter((v) => v !== "timeline" || resources !== void 0);
	const formatter = useViewFormatter(props);
	const cal = useCalendar({
		...props,
		formatter
	});
	const store = useEventStore({
		events: props.events,
		defaultEvents: props.defaultEvents,
		onEventsChange: props.onEventsChange,
		timeZone: cal.timeZone,
		scope: editScope
	});
	const sourceRange = useMemo(() => source ? {
		start: cal.range.start,
		end: cal.range.end,
		timeZone: cal.timeZone
	} : void 0, [
		source,
		cal.range,
		cal.timeZone
	]);
	const loaded = useEventSource(source, sourceRange);
	const [selectedKey, setSelectedKey] = useControllable({
		value: props.selectedKey,
		defaultValue: props.defaultSelectedKey,
		onChange: props.onSelectedKeyChange,
		controlled: Object.hasOwn(props, "selectedKey")
	});
	const value = {
		calendar: cal,
		views,
		viewProps: {
			locale: props.locale,
			hour12: props.hour12,
			weekStartsOn: props.weekStartsOn,
			now: props.now,
			renderEvent: props.renderEvent,
			classNames: props.classNames,
			formatter,
			events: source ? loaded.events : store.events,
			date: cal.date,
			timeZone: cal.timeZone,
			selectedKey,
			onEventClick: (o) => {
				setSelectedKey(o.key);
				props.onEventClick?.(o);
			},
			onEventChange: props.onEventChange ?? (source ? void 0 : (change) => store.apply(change)),
			onEventDelete: props.onEventDelete ?? (source ? void 0 : (o) => store.remove(o)),
			onSelectSlot: (selection) => {
				props.onSelectSlot?.(selection);
				const draft = source ? void 0 : createEvent?.(selection);
				if (!draft) return;
				const start = selection.allDay ? startOfDay(selection.start) : fromZoned(selection.start, cal.timeZone);
				const end = selection.allDay ? startOfDay(selection.end) : fromZoned(selection.end, cal.timeZone);
				store.add({
					...draft,
					start,
					end,
					allDay: selection.allDay,
					resourceId: draft.resourceId ?? selection.resourceId
				});
			},
			onDayClick: props.onDayClick ?? ((day) => {
				cal.setDate(day);
				if (views.includes("day")) cal.setView("day");
			})
		},
		layout: {
			resources,
			weekDays,
			slotMinutes,
			snapMinutes,
			hourHeight,
			agendaDays,
			timelineDays
		},
		store,
		status: loaded.status
	};
	const hostRef = useRef(null);
	useCalendarShortcuts(hostRef, {
		views,
		today: cal.today,
		prev: cal.prev,
		next: cal.next,
		setView: cal.setView
	}, { enabled: keyboardShortcuts });
	return /* @__PURE__ */ jsx(EventCalendarContext.Provider, {
		value,
		children: /* @__PURE__ */ jsx("div", {
			className: cn("flex h-full min-h-0 flex-col bg-background", className),
			ref: hostRef,
			"data-sched-calendar": "",
			"data-view": cal.view,
			"data-status": source ? loaded.status : void 0,
			children
		})
	});
}
/** The toolbar row. Without children: Today, Previous / Next, Title, `extra`, the view switcher. */
function EventCalendarToolbarPart({ extra, children, className }) {
	return /* @__PURE__ */ jsx(ToolbarFrame, {
		className,
		children: children ?? /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx(EventCalendarToday, {}),
			/* @__PURE__ */ jsx(EventCalendarStep, {}),
			/* @__PURE__ */ jsx(EventCalendarTitle, {}),
			/* @__PURE__ */ jsxs("div", {
				className: "ms-auto flex items-center gap-2",
				children: [extra, /* @__PURE__ */ jsx(EventCalendarViewSwitcher, {})]
			})
		] })
	});
}
/** The Today button of `EventCalendar`: moves the anchor to today. */
function EventCalendarToday({ className, children }) {
	const { calendar } = useEventCalendarContext();
	return /* @__PURE__ */ jsx(IconName, {
		label: "Today (T)",
		hint: true,
		children: /* @__PURE__ */ jsx(CalendarButton, {
			className,
			onClick: calendar.today,
			"data-sched-part": "today",
			children: children ?? "Today"
		})
	});
}
/** Previous and Next as one joined pair; use `EventCalendar.Prev` / `EventCalendar.Next` to place them apart. */
function EventCalendarStep({ className, classNames }) {
	const { calendar } = useEventCalendarContext();
	return /* @__PURE__ */ jsx(StepButtons, {
		onPrev: calendar.prev,
		onNext: calendar.next,
		className,
		classNames
	});
}
/** The Previous button of `EventCalendar`, on its own; steps back one view length. */
function EventCalendarPrev({ className, children }) {
	const { calendar } = useEventCalendarContext();
	return /* @__PURE__ */ jsx(IconName, {
		label: "Previous (←)",
		children: /* @__PURE__ */ jsx(CalendarButton, {
			className,
			onClick: calendar.prev,
			"aria-label": "Previous",
			"data-sched-part": "prev",
			children: children ?? "‹"
		})
	});
}
/** The Next button of `EventCalendar`, on its own; steps forward one view length. */
function EventCalendarNext({ className, children }) {
	const { calendar } = useEventCalendarContext();
	return /* @__PURE__ */ jsx(IconName, {
		label: "Next (→)",
		children: /* @__PURE__ */ jsx(CalendarButton, {
			className,
			onClick: calendar.next,
			"aria-label": "Next",
			"data-sched-part": "next",
			children: children ?? "›"
		})
	});
}
/** The `EventCalendar` toolbar title for the shown range ("October 2026"). */
function EventCalendarTitle({ className }) {
	const { calendar } = useEventCalendarContext();
	return /* @__PURE__ */ jsx(ToolbarTitle, {
		className,
		children: calendar.title
	});
}
/** The `EventCalendar` view switcher: one segment per offered view. */
function EventCalendarViewSwitcher(props) {
	const { calendar, views } = useEventCalendarContext();
	return /* @__PURE__ */ jsx(ViewSwitcher, {
		...props,
		view: calendar.view,
		views,
		onViewChange: calendar.setView
	});
}
/** The kit's renderer per view; `EventCalendar.View`'s `render` overrides any of them. */
const DEFAULT_VIEW_RENDERERS = {
	month: (p) => /* @__PURE__ */ jsx(MonthView, { ...p }),
	week: (p, l) => /* @__PURE__ */ jsx(TimeGridView, {
		...p,
		days: l.weekDays ?? 7,
		slotMinutes: l.slotMinutes,
		snapMinutes: l.snapMinutes,
		hourHeight: l.hourHeight
	}),
	day: (p, l) => /* @__PURE__ */ jsx(TimeGridView, {
		...p,
		days: 1,
		slotMinutes: l.slotMinutes,
		snapMinutes: l.snapMinutes,
		hourHeight: l.hourHeight
	}),
	agenda: (p, l) => /* @__PURE__ */ jsx(AgendaView, {
		...p,
		days: l.agendaDays
	}),
	timeline: (p, l) => /* @__PURE__ */ jsx(ResourceTimeline, {
		...p,
		resources: l.resources ?? [],
		days: l.timelineDays,
		snapMinutes: l.snapMinutes
	})
};
/** The active view, filling the space left by the toolbar. */
function EventCalendarViewPart({ render, className }) {
	const { calendar, viewProps, layout } = useEventCalendarContext();
	const draw = render?.[calendar.view] ?? DEFAULT_VIEW_RENDERERS[calendar.view];
	return /* @__PURE__ */ jsx("div", {
		className: cn("min-h-0 flex-1", className),
		"data-sched-part": "body",
		children: draw(viewProps, layout)
	});
}
//#endregion
export { DEFAULT_VIEW_RENDERERS, EventCalendarNext, EventCalendarPrev, EventCalendarRoot, EventCalendarStep, EventCalendarTitle, EventCalendarToday, EventCalendarToolbarPart, EventCalendarViewPart, EventCalendarViewSwitcher, useEventCalendarContext };
