"use client";
import { DAY_MINUTES, addDays, addMinutes, atMinute, clamp, dayKey, dayRange, isSameDay, minuteOfDay, snap, startOfWeek } from "../core/time.js";
import { zoneLabel } from "../core/zone.js";
import { expandEvents } from "../core/occurrences.js";
import { isAllDayLike, layoutDay, layoutRow, segmentsForDay } from "../core/layout.js";
import { rangeBetween, resizeRange } from "../core/edit.js";
import { startGesture } from "../dom/gesture.js";
import { useNow } from "../react/use-now.js";
import { eventLabel, handleEventKey, useViewFormatter, withPreview } from "./shared.js";
import { FOCUS_RING, colorOf } from "./styles.js";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useCurrentTime, useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
import { directionOf } from "@kitora/keyboard/roving";
import { Repeat } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/time-grid.tsx
/** Width of the hour gutter. */
const GUTTER_PX = 56;
/** Height of one all-day lane. */
const LANE_PX = 22;
/** Pixels left above the scrolled-to hour, so its gutter label is not cut by the sticky header. */
const SCROLL_AIR_PX = 10;
/** Shortest drawn event, in minutes, so a 5-minute event stays clickable. */
const MIN_EVENT_MINUTES = 20;
/** The week and day views: day columns over an hour grid, with overlapping events side by side, an all-day lane, a now line, and drag to move, resize or create. */
function TimeGridView(props) {
	const { events, date, locale, selectedKey, onEventChange, onSelectSlot, onDayClick, renderEvent, className, classNames } = props;
	const timeZone = useDefaultTimeZone(props.timeZone);
	const nowMs = useCurrentTime();
	const viewLocale = useDefaultLocale(locale);
	const fmt = useViewFormatter(props);
	const count = props.days ?? 7;
	const slotMinutes = props.slotMinutes ?? 30;
	const snapMinutes = props.snapMinutes ?? 15;
	const hourHeight = props.hourHeight ?? 48;
	const startMin = (props.dayStartHour ?? 0) * 60;
	const endMin = (props.dayEndHour ?? 24) * 60;
	const ppm = hourHeight / 60;
	const days = useMemo(() => dayRange(count > 1 ? startOfWeek(date, props.weekStartsOn ?? 1) : date, count), [
		date,
		count,
		props.weekStartsOn
	]);
	const rangeStart = days[0];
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
	const [creating, setCreating] = useState();
	const occurrences = useMemo(() => withPreview(base, preview), [base, preview]);
	const now = useNow(timeZone, props.now);
	const scrollRef = useRef(null);
	const colsRef = useRef(null);
	const allDayRef = useRef(null);
	const suppressClick = useRef(false);
	const scrollToHour = props.scrollToHour ?? 8;
	useLayoutEffect(() => {
		const el = scrollRef.current;
		if (el) el.scrollTop = Math.max(0, (scrollToHour * 60 - startMin) * ppm - SCROLL_AIR_PX);
	}, [
		ppm,
		startMin,
		scrollToHour
	]);
	const allDay = useMemo(() => layoutRow(occurrences, days, isAllDayLike), [occurrences, days]);
	const columns = useMemo(() => days.map((day) => layoutDay(segmentsForDay(occurrences, day), MIN_EVENT_MINUTES)), [occurrences, days]);
	const geometry = (el) => {
		const rect = () => el?.getBoundingClientRect();
		return {
			dayAt: (x) => {
				const r = rect();
				if (!el || !r) return 0;
				const fromStart = directionOf(el) === "rtl" ? r.right - x : x - r.left;
				return clamp(Math.floor(fromStart / r.width * count), 0, count - 1);
			},
			minuteAt: (y) => {
				const r = rect();
				return r ? startMin + (y - r.top) / ppm : startMin;
			}
		};
	};
	const editable = (o) => Boolean(onEventChange) && !o.event.readOnly;
	const startMove = (e, o, mode, fromAllDay) => {
		if (e.button !== 0 || !editable(o)) return;
		e.stopPropagation();
		const g = geometry(fromAllDay ? allDayRef.current : colsRef.current);
		const downDay = g.dayAt(e.clientX);
		const downMin = g.minuteAt(e.clientY);
		let latest;
		startGesture(e, {
			onMove: (ev) => {
				const dDays = g.dayAt(ev.clientX) - downDay;
				let range;
				if (mode === "move") {
					const dMin = fromAllDay ? 0 : snap(g.minuteAt(ev.clientY) - downMin, snapMinutes);
					range = {
						start: addMinutes(addDays(o.start, dDays), dMin),
						end: addMinutes(addDays(o.end, dDays), dMin)
					};
				} else {
					const to = atMinute(days[g.dayAt(ev.clientX)], clamp(snap(g.minuteAt(ev.clientY), snapMinutes), startMin, endMin));
					range = resizeRange(o.start, o.end, mode === "resize-end" ? "end" : "start", to, snapMinutes);
				}
				latest = {
					key: o.key,
					...range
				};
				setPreview(latest);
			},
			onEnd: (_ev, moved) => {
				setPreview(void 0);
				if (!moved || !latest) return;
				suppressClick.current = true;
				if (latest.start.getTime() === o.start.getTime() && latest.end.getTime() === o.end.getTime()) return;
				onEventChange?.({
					occurrence: o,
					kind: mode,
					start: latest.start,
					end: latest.end,
					allDay: o.allDay
				});
			},
			onCancel: () => setPreview(void 0)
		});
	};
	const startCreate = (e, allDayRow) => {
		if (e.button !== 0 || !onSelectSlot) return;
		const g = geometry(allDayRow ? allDayRef.current : colsRef.current);
		const dayIndex = g.dayAt(e.clientX);
		const slotAt = (y) => atMinute(days[dayIndex], clamp(Math.floor(g.minuteAt(y) / slotMinutes) * slotMinutes, startMin, endMin - slotMinutes));
		const anchor = allDayRow ? days[dayIndex] : slotAt(e.clientY);
		const make = (x, y) => {
			if (allDayRow) {
				const other = days[g.dayAt(x)];
				const [lo, hi] = other < anchor ? [other, anchor] : [anchor, other];
				return {
					dayIndex: days.indexOf(lo),
					start: lo,
					end: addDays(hi, 1),
					allDay: true
				};
			}
			return {
				dayIndex,
				...rangeBetween(anchor, slotAt(y), slotMinutes),
				allDay: false
			};
		};
		let latest = make(e.clientX, e.clientY);
		setCreating(latest);
		startGesture(e, {
			onMove: (ev) => {
				latest = make(ev.clientX, ev.clientY);
				setCreating(latest);
			},
			onEnd: () => {
				setCreating(void 0);
				onSelectSlot({
					start: latest.start,
					end: latest.end,
					allDay: latest.allDay
				});
			},
			onCancel: () => setCreating(void 0)
		});
	};
	const click = (o) => {
		if (suppressClick.current) {
			suppressClick.current = false;
			return;
		}
		props.onEventClick?.(o);
	};
	const hours = useMemo(() => {
		const out = [];
		for (let m = startMin; m < endMin; m += 60) out.push(m);
		return out;
	}, [startMin, endMin]);
	const gridHeight = (endMin - startMin) * ppm;
	const gridCols = { gridTemplateColumns: `repeat(${count}, minmax(0, 1fr))` };
	const allDayHeight = Math.max(1, allDay.lanes) * LANE_PX + 6;
	const showAllDay = props.showAllDay ?? true;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex h-full min-h-0 flex-col text-[13px]", classNames?.root, className),
		"data-sched-view": "time-grid",
		"aria-label": `${count === 1 ? "Day" : "Week"} view`,
		role: "region",
		children: /* @__PURE__ */ jsxs("div", {
			ref: scrollRef,
			className: "relative min-h-0 flex-1 overflow-y-auto overscroll-contain",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "sticky top-0 z-20 border-b bg-background",
				children: [/* @__PURE__ */ jsxs("div", {
					className: cn("flex", classNames?.header),
					"data-sched-day-header": "",
					children: [/* @__PURE__ */ jsx(IconName, {
						label: timeZone,
						hint: true,
						children: /* @__PURE__ */ jsx("div", {
							className: "flex shrink-0 items-end justify-end pe-2 pb-1 text-[10px] text-muted-foreground tabular-nums",
							style: { width: GUTTER_PX },
							children: zoneLabel(new Date(nowMs), timeZone, viewLocale)
						})
					}), /* @__PURE__ */ jsx("div", {
						className: "grid flex-1",
						style: gridCols,
						children: days.map((day) => {
							const today = isSameDay(day, now);
							return /* @__PURE__ */ jsxs("button", {
								type: "button",
								onClick: () => onDayClick?.(day),
								className: cn("flex h-11 flex-col items-center justify-center gap-0.5 border-s text-muted-foreground hover:bg-muted/50", FOCUS_RING, !onDayClick && "cursor-default"),
								"aria-label": fmt.longDate(day),
								"aria-current": today ? "date" : void 0,
								children: [/* @__PURE__ */ jsx("span", {
									className: "text-[11px] font-medium uppercase tracking-wide",
									children: fmt.weekday(day)
								}), /* @__PURE__ */ jsx("span", {
									className: cn("flex size-6 items-center justify-center rounded-full text-[14px] font-semibold tabular-nums text-foreground", today && "bg-primary text-primary-foreground"),
									children: day.getDate()
								})]
							}, dayKey(day));
						})
					})]
				}), showAllDay ? /* @__PURE__ */ jsxs("div", {
					className: "flex border-t",
					children: [/* @__PURE__ */ jsx("div", {
						className: "shrink-0 pt-1 pe-2 text-end text-[10px] text-muted-foreground",
						style: { width: GUTTER_PX },
						children: "all-day"
					}), /* @__PURE__ */ jsxs("div", {
						ref: allDayRef,
						className: "relative flex-1",
						style: { height: allDayHeight },
						onPointerDown: (e) => startCreate(e, true),
						"data-sched-allday": "",
						children: [
							/* @__PURE__ */ jsx("div", {
								className: "absolute inset-0 grid",
								style: gridCols,
								"aria-hidden": true,
								children: days.map((d) => /* @__PURE__ */ jsx("div", { className: "border-s" }, dayKey(d)))
							}),
							creating?.allDay ? /* @__PURE__ */ jsx("div", {
								className: "pointer-events-none absolute rounded border border-dashed border-primary bg-primary/10",
								style: {
									insetInlineStart: `${days.findIndex((d) => isSameDay(d, creating.start)) / count * 100}%`,
									width: `${Math.round((creating.end.getTime() - creating.start.getTime()) / 864e5) / count * 100}%`,
									top: 3,
									height: 19
								}
							}) : null,
							allDay.bars.map((bar) => {
								const o = bar.occurrence;
								const c = colorOf(o.event.color);
								return /* @__PURE__ */ jsx("button", {
									type: "button",
									"data-sched-event": o.key,
									"aria-label": eventLabel(o, fmt),
									"aria-pressed": selectedKey === o.key,
									"data-selected": selectedKey === o.key ? "" : void 0,
									"data-readonly": o.event.readOnly ? "" : void 0,
									onPointerDown: (e) => startMove(e, o, "move", true),
									onClick: () => click(o),
									onKeyDown: (e) => handleEventKey(e, o, {
										minutes: snapMinutes,
										vertical: false
									}, props) && e.preventDefault(),
									className: cn("absolute flex items-center overflow-hidden rounded px-1.5 text-start text-[12px] font-medium whitespace-nowrap", c.solid, FOCUS_RING, bar.continuesBefore && "rounded-s-none", bar.continuesAfter && "rounded-e-none", selectedKey === o.key && "ring-2 ring-foreground/70", preview?.key === o.key && "shadow-lg opacity-90", editable(o) && "cursor-grab", classNames?.event, selectedKey === o.key && classNames?.selected),
									style: {
										insetInlineStart: `calc(${bar.startIndex / count * 100}% + 2px)`,
										width: `calc(${(bar.endIndex - bar.startIndex + 1) / count * 100}% - 4px)`,
										top: 3 + bar.lane * LANE_PX,
										height: 19
									},
									children: renderEvent ? renderEvent(o) : /* @__PURE__ */ jsx(TruncatedText, {
										measure: "rest",
										children: o.event.title
									})
								}, o.key);
							})
						]
					})]
				}) : null]
			}), /* @__PURE__ */ jsxs("div", {
				className: "relative flex",
				style: { height: gridHeight },
				children: [/* @__PURE__ */ jsx("div", {
					className: "relative shrink-0",
					style: { width: GUTTER_PX },
					"aria-hidden": true,
					children: hours.map((m) => m > startMin ? /* @__PURE__ */ jsx("span", {
						className: "absolute end-2 -translate-y-1/2 text-[10px] text-muted-foreground tabular-nums",
						style: { top: (m - startMin) * ppm },
						children: fmt.hour(atMinute(rangeStart, m))
					}, m) : null)
				}), /* @__PURE__ */ jsxs("div", {
					ref: colsRef,
					className: "relative grid flex-1",
					style: gridCols,
					onPointerDown: (e) => startCreate(e, false),
					"data-sched-columns": "",
					children: [/* @__PURE__ */ jsx("div", {
						className: "pointer-events-none absolute inset-0",
						"aria-hidden": true,
						children: hours.map((m) => /* @__PURE__ */ jsx("div", {
							className: "absolute inset-x-0 border-t border-border/70",
							style: { top: (m - startMin) * ppm },
							children: slotMinutes < 60 ? Array.from({ length: 60 / slotMinutes - 1 }, (_, i) => /* @__PURE__ */ jsx("div", {
								className: "absolute inset-x-0 border-t border-dashed border-border/40",
								style: { top: (i + 1) * slotMinutes * ppm }
							}, i)) : null
						}, m))
					}), days.map((day, i) => {
						const weekend = day.getDay() === 0 || day.getDay() === 6;
						const today = isSameDay(day, now);
						const nowMin = minuteOfDay(now);
						return /* @__PURE__ */ jsxs("div", {
							className: cn("relative border-s", weekend && "bg-muted/25"),
							"data-sched-day": dayKey(day),
							children: [
								columns[i].map((seg) => /* @__PURE__ */ jsx(TimedEvent, {
									seg,
									props,
									ppm,
									startMin,
									snapMinutes,
									selected: selectedKey === seg.occurrence.key,
									dragging: preview?.key === seg.occurrence.key,
									editable: editable(seg.occurrence),
									onPointerDown: startMove,
									onClick: click,
									renderEvent,
									fmt
								}, seg.occurrence.key)),
								creating && !creating.allDay && creating.dayIndex === i ? /* @__PURE__ */ jsxs("div", {
									className: "pointer-events-none absolute inset-x-1 z-10 rounded-md border border-dashed border-primary bg-primary/10 px-1.5 py-0.5 text-[11px] font-medium text-primary tabular-nums",
									style: {
										top: (minuteOfDay(creating.start) - startMin) * ppm,
										height: Math.max(slotMinutes * ppm, (creating.end.getTime() - creating.start.getTime()) / 6e4 * ppm)
									},
									children: [
										fmt.time(creating.start),
										" – ",
										fmt.time(creating.end)
									]
								}) : null,
								today && nowMin >= startMin && nowMin <= endMin ? /* @__PURE__ */ jsx("div", {
									className: "pointer-events-none absolute inset-x-0 z-10 border-t-2 border-rose-500",
									style: { top: (nowMin - startMin) * ppm },
									"data-sched-now": "",
									children: /* @__PURE__ */ jsx("span", { className: "absolute -top-[5px] -start-[5px] size-2 rounded-full bg-rose-500" })
								}) : null
							]
						}, dayKey(day));
					})]
				})]
			})]
		})
	});
}
/** One timed event tile in a day column, with its two resize edges. */
function TimedEvent({ seg, props, ppm, startMin, snapMinutes, selected, dragging, editable, onPointerDown, onClick, renderEvent, fmt }) {
	const o = seg.occurrence;
	const c = colorOf(o.event.color);
	const top = (seg.startMinute - startMin) * ppm;
	const height = Math.max(MIN_EVENT_MINUTES * ppm, (Math.min(seg.endMinute, DAY_MINUTES) - seg.startMinute) * ppm) - 1;
	const compact = height < 34;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("absolute z-[1] overflow-hidden rounded-md border-s-[3px] shadow-sm ring-1 ring-background", c.tile, selected && "z-[5] ring-2 ring-foreground/70", dragging && "z-[6] shadow-lg opacity-90", props.classNames?.event, selected && props.classNames?.selected),
		"data-selected": selected ? "" : void 0,
		"data-readonly": o.event.readOnly ? "" : void 0,
		style: {
			top,
			height,
			insetInlineStart: `calc(${seg.column / seg.columns * 100}% + 1px)`,
			width: `calc(${seg.span / seg.columns * 100}% - 3px)`
		},
		children: [
			/* @__PURE__ */ jsx("button", {
				type: "button",
				"data-sched-event": o.key,
				"aria-label": eventLabel(o, fmt),
				"aria-pressed": selected,
				onPointerDown: (e) => onPointerDown(e, o, "move", false),
				onClick: () => onClick(o),
				onKeyDown: (e) => handleEventKey(e, o, {
					minutes: snapMinutes,
					vertical: true
				}, props) && e.preventDefault(),
				className: cn("flex size-full flex-col items-start px-1.5 py-0.5 text-start leading-tight", FOCUS_RING, editable && "cursor-grab active:cursor-grabbing", compact && "flex-row items-center gap-1"),
				children: renderEvent ? renderEvent(o) : /* @__PURE__ */ jsxs(Fragment, { children: [
					/* @__PURE__ */ jsxs("span", {
						className: "flex w-full min-w-0 items-center gap-1 text-[12px] font-medium",
						children: [/* @__PURE__ */ jsx(TruncatedText, {
							measure: "rest",
							children: o.event.title || "(No title)"
						}), o.recurring ? /* @__PURE__ */ jsx(Repeat, {
							className: "size-2.5 shrink-0 opacity-60",
							"aria-hidden": true
						}) : null]
					}),
					/* @__PURE__ */ jsxs(TruncatedText, {
						measure: "rest",
						className: cn("text-[11px] opacity-80 tabular-nums", compact && "shrink-0"),
						children: [fmt.time(o.start), compact ? "" : ` – ${fmt.time(o.end)}`]
					}),
					!compact && height > 52 && o.event.location ? /* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						className: "text-[11px] opacity-80",
						children: o.event.location
					}) : null
				] })
			}),
			editable && !seg.continuesBefore ? /* @__PURE__ */ jsx("div", {
				className: "absolute inset-x-0 top-0 h-1.5 cursor-ns-resize",
				onPointerDown: (e) => onPointerDown(e, o, "resize-start", false),
				"data-sched-resize": "start",
				"aria-hidden": true
			}) : null,
			editable && !seg.continuesAfter ? /* @__PURE__ */ jsx("div", {
				className: "absolute inset-x-0 bottom-0 h-1.5 cursor-ns-resize",
				onPointerDown: (e) => onPointerDown(e, o, "resize-end", false),
				"data-sched-resize": "end",
				"aria-hidden": true
			}) : null
		]
	});
}
//#endregion
export { TimeGridView };
