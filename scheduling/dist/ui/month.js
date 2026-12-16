"use client";
import { addDays, clamp, dayKey, diffDays, isSameDay, monthGrid } from "../core/time.js";
import { expandEvents } from "../core/occurrences.js";
import { isAllDayLike, layoutRow } from "../core/layout.js";
import { startGesture } from "../dom/gesture.js";
import { useNow } from "../react/use-now.js";
import { eventLabel, handleEventKey, useViewFormatter, withPreview } from "./shared.js";
import { FOCUS_RING, colorOf } from "./styles.js";
import { useMemo, useRef, useState } from "react";
import { useDefaultTimeZone } from "@kitora/primitives/react";
import { directionOf } from "@kitora/keyboard/roving";
import { Repeat } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/month.tsx
/**
* Pixel height of one bar lane, and the space above the first for the date number. A bar is a lane less its 3 px gap:
* 24 px, like the date number above it, the smallest tap target WCAG 2.5.8 allows for neighbours this close.
*/
const LANE_PX = 27;
const HEADER_PX = 30;
/** The month view: a grid of weeks with all-day and timed events as bars in lanes, "+N more" overflow, and drag to move or create. */
function MonthView(props) {
	const { events, date, selectedKey, classNames, onEventChange, onSelectSlot, onDayClick, renderEvent, className } = props;
	const timeZone = useDefaultTimeZone(props.timeZone);
	const fmt = useViewFormatter(props);
	const maxLanes = props.maxLanes ?? 3;
	const weeks = useMemo(() => monthGrid(date, props.weekStartsOn ?? 1, props.fixedWeeks ?? true), [
		date,
		props.weekStartsOn,
		props.fixedWeeks
	]);
	const days = useMemo(() => weeks.flat(), [weeks]);
	const base = useMemo(() => expandEvents(events, {
		start: days[0],
		end: addDays(days[days.length - 1], 1),
		timeZone
	}), [
		events,
		days,
		timeZone
	]);
	const [preview, setPreview] = useState();
	const [selecting, setSelecting] = useState();
	const occurrences = useMemo(() => withPreview(base, preview), [base, preview]);
	const rows = useMemo(() => weeks.map((week) => layoutRow(occurrences, week)), [occurrences, weeks]);
	const now = useNow(timeZone, props.now);
	const gridRef = useRef(null);
	const suppressClick = useRef(false);
	const dayAt = (x, y) => {
		const el = gridRef.current;
		const r = el?.getBoundingClientRect();
		if (!el || !r) return days[0];
		const fromStart = directionOf(el) === "rtl" ? r.right - x : x - r.left;
		const col = clamp(Math.floor(fromStart / r.width * 7), 0, 6);
		const row = clamp(Math.floor((y - r.top) / r.height * weeks.length), 0, weeks.length - 1);
		return weeks[row][col];
	};
	const editable = (o) => Boolean(onEventChange) && !o.event.readOnly;
	const startMove = (e, o) => {
		if (e.button !== 0 || !editable(o)) return;
		e.stopPropagation();
		const downDay = dayAt(e.clientX, e.clientY);
		let latest;
		startGesture(e, {
			onMove: (ev) => {
				const delta = diffDays(downDay, dayAt(ev.clientX, ev.clientY));
				latest = {
					key: o.key,
					start: addDays(o.start, delta),
					end: addDays(o.end, delta)
				};
				setPreview(latest);
			},
			onEnd: (_ev, moved) => {
				setPreview(void 0);
				if (!moved || !latest) return;
				suppressClick.current = true;
				if (latest.start.getTime() !== o.start.getTime()) onEventChange?.({
					occurrence: o,
					kind: "move",
					start: latest.start,
					end: latest.end,
					allDay: o.allDay
				});
			},
			onCancel: () => setPreview(void 0)
		});
	};
	const startSelect = (e) => {
		if (e.button !== 0 || !onSelectSlot) return;
		const anchor = dayAt(e.clientX, e.clientY);
		const make = (x, y) => {
			const other = dayAt(x, y);
			const [lo, hi] = other < anchor ? [other, anchor] : [anchor, other];
			return {
				start: lo,
				end: addDays(hi, 1)
			};
		};
		let latest = make(e.clientX, e.clientY);
		startGesture(e, {
			onMove: (ev) => {
				latest = make(ev.clientX, ev.clientY);
				setSelecting(latest);
			},
			onEnd: (_ev, moved) => {
				setSelecting(void 0);
				if (moved) onSelectSlot({
					...latest,
					allDay: true
				});
			},
			onCancel: () => setSelecting(void 0)
		});
	};
	const click = (o) => {
		if (suppressClick.current) {
			suppressClick.current = false;
			return;
		}
		props.onEventClick?.(o);
	};
	const month = date.getMonth();
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex h-full min-h-0 flex-col text-[13px]", classNames?.root, className),
		"data-sched-view": "month",
		role: "region",
		"aria-label": "Month view",
		children: [/* @__PURE__ */ jsx("div", {
			className: cn("grid shrink-0 grid-cols-7 border-b", classNames?.header),
			"aria-hidden": true,
			"data-sched-day-header": "",
			children: weeks[0].map((d) => /* @__PURE__ */ jsx("div", {
				className: "px-2 py-1 text-[11px] font-medium uppercase tracking-wide text-muted-foreground",
				children: fmt.weekday(d)
			}, dayKey(d)))
		}), /* @__PURE__ */ jsx("div", {
			ref: gridRef,
			className: "grid min-h-0 flex-1 overflow-y-auto",
			style: { gridTemplateRows: `repeat(${weeks.length}, minmax(84px, 1fr))` },
			onPointerDown: startSelect,
			children: weeks.map((week, w) => {
				const { bars } = rows[w];
				const hidden = week.map((_, i) => bars.filter((b) => b.lane >= maxLanes && b.startIndex <= i && b.endIndex >= i));
				return /* @__PURE__ */ jsxs("div", {
					className: "relative grid grid-cols-7 border-b last:border-b-0",
					children: [week.map((day, i) => {
						const outside = day.getMonth() !== month;
						const today = isSameDay(day, now);
						const selected = selecting && day >= selecting.start && day < selecting.end;
						return /* @__PURE__ */ jsxs("div", {
							"data-sched-day": dayKey(day),
							onDoubleClick: () => onSelectSlot?.({
								start: day,
								end: addDays(day, 1),
								allDay: true
							}),
							className: cn("relative border-s first:border-s-0", outside && "bg-muted/30", selected && "bg-primary/10"),
							children: [/* @__PURE__ */ jsx("button", {
								type: "button",
								onPointerDown: (e) => e.stopPropagation(),
								onClick: () => onDayClick?.(day),
								"aria-label": fmt.fullDate(day),
								"aria-current": today ? "date" : void 0,
								className: cn("absolute top-1 start-1 flex h-6 min-w-6 items-center justify-center rounded-full px-1 text-[12px] font-medium tabular-nums", FOCUS_RING, outside ? "text-muted-foreground" : "text-foreground", today && "bg-primary text-primary-foreground", onDayClick && !today && "hover:bg-muted"),
								children: day.getDate() === 1 ? fmt.shortDate(day) : day.getDate()
							}), hidden[i].length > 0 ? /* @__PURE__ */ jsxs("button", {
								type: "button",
								onPointerDown: (e) => e.stopPropagation(),
								onClick: () => (props.onShowMore ?? ((d) => onDayClick?.(d)))(day, bars.filter((b) => b.startIndex <= i && b.endIndex >= i).map((b) => b.occurrence)),
								className: cn("absolute start-1 rounded px-1 text-[11px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground", FOCUS_RING),
								style: { top: HEADER_PX + maxLanes * LANE_PX },
								children: [
									"+",
									hidden[i].length,
									" more"
								]
							}) : null]
						}, dayKey(day));
					}), bars.filter((b) => b.lane < maxLanes).map((bar) => /* @__PURE__ */ jsx(MonthBar, {
						bar,
						props,
						selected: selectedKey === bar.occurrence.key,
						dragging: preview?.key === bar.occurrence.key,
						editable: editable(bar.occurrence),
						onPointerDown: startMove,
						onClick: click,
						renderEvent,
						fmt
					}, bar.occurrence.key))]
				}, dayKey(week[0]));
			})
		})]
	});
}
function MonthBar({ bar, props, selected, dragging, editable, onPointerDown, onClick, renderEvent, fmt }) {
	const o = bar.occurrence;
	const c = colorOf(o.event.color);
	const solid = isAllDayLike(o) || bar.endIndex > bar.startIndex;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-sched-event": o.key,
		"aria-label": eventLabel(o, fmt),
		"data-selected": selected ? "" : void 0,
		"data-readonly": o.event.readOnly ? "" : void 0,
		"aria-pressed": selected,
		onPointerDown: (e) => onPointerDown(e, o),
		onClick: () => onClick(o),
		onKeyDown: (e) => handleEventKey(e, o, {
			minutes: 15,
			vertical: false
		}, props) && e.preventDefault(),
		className: cn("absolute flex items-center gap-1 overflow-hidden rounded px-1.5 text-start text-[12px] leading-none whitespace-nowrap", FOCUS_RING, solid ? cn(c.solid, "font-medium") : "hover:bg-muted", bar.continuesBefore && "rounded-s-none", bar.continuesAfter && "rounded-e-none", selected && "ring-2 ring-foreground/70", dragging && "z-10 shadow-lg opacity-90", editable && "cursor-grab", props.classNames?.event, selected && props.classNames?.selected),
		style: {
			insetInlineStart: `calc(${bar.startIndex / 7 * 100}% + 3px)`,
			width: `calc(${(bar.endIndex - bar.startIndex + 1) / 7 * 100}% - 6px)`,
			top: HEADER_PX + bar.lane * LANE_PX,
			height: 24
		},
		children: renderEvent ? renderEvent(o) : solid ? /* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			children: o.event.title
		}) : /* @__PURE__ */ jsxs(Fragment, { children: [
			/* @__PURE__ */ jsx("span", {
				className: cn("size-1.5 shrink-0 rounded-full", c.dot),
				"aria-hidden": true
			}),
			/* @__PURE__ */ jsx("span", {
				className: "shrink-0 text-muted-foreground tabular-nums",
				children: fmt.time(o.start)
			}),
			/* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				className: "font-medium",
				children: o.event.title
			}),
			o.recurring ? /* @__PURE__ */ jsx(Repeat, {
				className: "size-2.5 shrink-0 opacity-50",
				"aria-hidden": true
			}) : null
		] })
	});
}
//#endregion
export { MonthView };
