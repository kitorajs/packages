"use client";
import { MINUTE_MS, addDays, addMinutes, atMinute, clamp, dayKey, dayRange, isSameDay, minuteOfDay, snap, startOfDay } from "../core/time.js";
import { expandEvents } from "../core/occurrences.js";
import { layoutTrack } from "../core/layout.js";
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
import { IconName } from "@kitora/ui/icon-name";
//#region src/ui/timeline.tsx
const LANE_PX = 26;
const ROW_PAD_PX = 6;
/** Below this width a bar shows no title (the label is in its tooltip and accessible name). */
const NARROW_BAR_PX = 28;
/** At this width a bar has room for its start time after the title. */
const TIMED_BAR_PX = 130;
/** The resource timeline: one row per resource along a horizontal time axis, with events as bars you can drag along time and between rows. */
function ResourceTimeline(props) {
	const { events, resources, date, selectedKey, onEventChange, onSelectSlot, renderEvent, className, classNames } = props;
	const timeZone = useDefaultTimeZone(props.timeZone);
	const fmt = useViewFormatter(props);
	const count = props.days ?? 1;
	const startMin = (props.dayStartHour ?? (count === 1 ? 7 : 0)) * 60;
	const endMin = (props.dayEndHour ?? (count === 1 ? 21 : 24)) * 60;
	const hourWidth = props.hourWidth ?? (count === 1 ? 72 : count <= 3 ? 36 : 14);
	const snapMinutes = props.snapMinutes ?? 15;
	const resourceWidth = props.resourceWidth ?? 176;
	const ppm = hourWidth / 60;
	const dayWidth = (endMin - startMin) * ppm;
	const days = useMemo(() => dayRange(date, count), [date, count]);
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
	const trackRef = useRef(null);
	const rowRefs = useRef(/* @__PURE__ */ new Map());
	const suppressClick = useRef(false);
	/** Wall time → x within the track; times in skipped hours clamp to the day's visible edge. */
	const xOf = (d) => {
		const i = clamp(Math.round((startOfDay(d).getTime() - days[0].getTime()) / 864e5), -1, count);
		if (i < 0) return 0;
		if (i >= count) return count * dayWidth;
		return i * dayWidth + (clamp(minuteOfDay(d), startMin, endMin) - startMin) * ppm;
	};
	/** x within the track, from its inline-start edge (the right one under right to left, read at each call) → wall time, snapped. */
	const timeAt = (clientX) => {
		const el = trackRef.current;
		const r = el?.getBoundingClientRect();
		const fromStart = el && r ? directionOf(el) === "rtl" ? r.right - clientX : clientX - r.left : 0;
		const x = r ? clamp(fromStart, 0, count * dayWidth - 1) : 0;
		const i = Math.floor(x / dayWidth);
		return atMinute(days[i], clamp(snap(startMin + (x - i * dayWidth) / ppm, snapMinutes), startMin, endMin));
	};
	const resourceAt = (clientY) => {
		for (const [id, el] of rowRefs.current) {
			const r = el.getBoundingClientRect();
			if (clientY >= r.top && clientY < r.bottom) return id;
		}
	};
	const editable = (o) => Boolean(onEventChange) && !o.event.readOnly;
	const startMove = (e, o, mode) => {
		if (e.button !== 0 || !editable(o)) return;
		e.stopPropagation();
		const downTime = timeAt(e.clientX);
		let latest;
		startGesture(e, {
			onMove: (ev) => {
				if (mode === "move") {
					const delta = Math.round((timeAt(ev.clientX).getTime() - downTime.getTime()) / MINUTE_MS);
					latest = {
						key: o.key,
						start: addMinutes(o.start, delta),
						end: addMinutes(o.end, delta),
						resourceId: resourceAt(ev.clientY) ?? o.event.resourceId
					};
				} else {
					const to = timeAt(ev.clientX);
					latest = {
						key: o.key,
						start: o.start,
						end: new Date(Math.max(to.getTime(), addMinutes(o.start, snapMinutes).getTime()))
					};
				}
				setPreview(latest);
			},
			onEnd: (_ev, moved) => {
				setPreview(void 0);
				if (!moved || !latest) return;
				suppressClick.current = true;
				const sameRow = (latest.resourceId ?? o.event.resourceId) === o.event.resourceId;
				if (latest.start.getTime() === o.start.getTime() && latest.end.getTime() === o.end.getTime() && sameRow) return;
				onEventChange?.({
					occurrence: o,
					kind: mode,
					start: latest.start,
					end: latest.end,
					allDay: false,
					resourceId: sameRow ? void 0 : latest.resourceId
				});
			},
			onCancel: () => setPreview(void 0)
		});
	};
	const startCreate = (e, resourceId) => {
		if (e.button !== 0 || !onSelectSlot) return;
		const anchor = timeAt(e.clientX);
		const make = (x) => {
			const t = timeAt(x);
			return t < anchor ? {
				resourceId,
				start: t,
				end: anchor
			} : {
				resourceId,
				start: anchor,
				end: t > anchor ? t : addMinutes(anchor, 60)
			};
		};
		let latest = make(e.clientX);
		setCreating(latest);
		startGesture(e, {
			onMove: (ev) => {
				latest = make(ev.clientX);
				setCreating(latest);
			},
			onEnd: () => {
				setCreating(void 0);
				onSelectSlot({
					start: latest.start,
					end: latest.end,
					allDay: false,
					resourceId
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
	const groups = useMemo(() => {
		const out = [];
		for (const r of resources) {
			const last = out[out.length - 1];
			if (last && last.group === r.group) last.items.push(r);
			else out.push({
				group: r.group,
				items: [r]
			});
		}
		return out;
	}, [resources]);
	const hours = useMemo(() => {
		const out = [];
		for (let m = startMin; m < endMin; m += 60) out.push(m);
		return out;
	}, [startMin, endMin]);
	const totalWidth = count * dayWidth;
	const nowX = days.some((d) => isSameDay(d, now)) && minuteOfDay(now) >= startMin && minuteOfDay(now) <= endMin ? xOf(now) : void 0;
	const labelEvery = hourWidth < 24 ? 6 : hourWidth < 48 ? 2 : 1;
	return /* @__PURE__ */ jsx("div", {
		className: cn("h-full min-h-0 overflow-auto overscroll-contain text-[13px]", classNames?.root, className),
		"data-sched-view": "timeline",
		role: "region",
		"aria-label": "Resource timeline",
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative",
			style: { width: resourceWidth + totalWidth },
			children: [
				/* @__PURE__ */ jsxs("div", {
					className: cn("sticky top-0 z-20 flex border-b bg-background", classNames?.header),
					"data-sched-day-header": "",
					children: [/* @__PURE__ */ jsxs("div", {
						className: "sticky start-0 z-10 flex shrink-0 items-end border-e bg-background px-2 pb-1 text-[11px] font-medium text-muted-foreground",
						style: { width: resourceWidth },
						children: [resources.length, " resources"]
					}), /* @__PURE__ */ jsx("div", {
						className: "relative",
						style: {
							width: totalWidth,
							height: count > 1 ? 44 : 28
						},
						children: days.map((d, i) => /* @__PURE__ */ jsxs("div", {
							className: "absolute top-0 bottom-0 border-s",
							style: {
								insetInlineStart: i * dayWidth,
								width: dayWidth
							},
							children: [count > 1 ? /* @__PURE__ */ jsxs(TruncatedText, {
								measure: "rest",
								render: /* @__PURE__ */ jsx("div", {}),
								className: cn("sticky start-0 px-1.5 pt-1 text-[12px] font-semibold", isSameDay(d, now) && "text-primary"),
								children: [
									fmt.weekday(d),
									" ",
									fmt.shortDate(d)
								]
							}) : null, hours.map((m, h) => h % labelEvery === 0 ? /* @__PURE__ */ jsx("span", {
								className: "absolute bottom-1 ps-1 text-[10px] text-muted-foreground tabular-nums",
								style: { insetInlineStart: (m - startMin) * ppm },
								children: fmt.hour(atMinute(d, m))
							}, m) : null)]
						}, dayKey(d)))
					})]
				}),
				/* @__PURE__ */ jsxs("div", {
					ref: trackRef,
					className: "pointer-events-none absolute top-0 bottom-0",
					style: {
						insetInlineStart: resourceWidth,
						width: totalWidth
					},
					"aria-hidden": true,
					children: [days.map((d, i) => hours.map((m) => /* @__PURE__ */ jsx("div", {
						className: cn("absolute top-0 bottom-0 border-s", m === startMin ? "border-border" : "border-border/40"),
						style: { insetInlineStart: i * dayWidth + (m - startMin) * ppm }
					}, `${dayKey(d)}-${m}`))), nowX !== void 0 ? /* @__PURE__ */ jsx("div", {
						className: "absolute top-0 bottom-0 z-10 border-s-2 border-rose-500",
						style: { insetInlineStart: nowX },
						"data-sched-now": ""
					}) : null]
				}),
				groups.map(({ group, items }) => /* @__PURE__ */ jsxs("div", {
					role: group ? "group" : void 0,
					"aria-label": group,
					children: [group ? /* @__PURE__ */ jsx("div", {
						className: "sticky start-0 z-[1] flex h-6 items-center border-b bg-muted/60 px-2 text-[11px] font-semibold tracking-wide text-muted-foreground uppercase",
						style: { width: resourceWidth + totalWidth },
						children: group
					}) : null, items.map((resource) => {
						const mine = occurrences.filter((o) => o.event.resourceId === resource.id);
						const { bars, lanes } = layoutTrack(mine, days[0], addDays(days[days.length - 1], 1));
						const height = lanes * LANE_PX + 12;
						return /* @__PURE__ */ jsxs("div", {
							className: "flex border-b",
							role: "group",
							"aria-label": resource.title,
							children: [/* @__PURE__ */ jsxs("div", {
								className: "sticky start-0 z-10 flex shrink-0 items-center gap-2 border-e bg-background px-2",
								style: { width: resourceWidth },
								children: [
									/* @__PURE__ */ jsx("span", {
										className: cn("size-2 shrink-0 rounded-full", colorOf(resource.color).dot),
										"aria-hidden": true
									}),
									/* @__PURE__ */ jsxs("span", {
										className: "min-w-0",
										children: [/* @__PURE__ */ jsx(TruncatedText, {
											measure: "rest",
											className: "block font-medium",
											children: resource.title
										}), resource.subtitle ? /* @__PURE__ */ jsx(TruncatedText, {
											measure: "rest",
											className: "block text-[11px] text-muted-foreground",
											children: resource.subtitle
										}) : null]
									}),
									/* @__PURE__ */ jsx("span", {
										className: "ms-auto text-[11px] text-muted-foreground tabular-nums",
										children: mine.length || ""
									})
								]
							}), /* @__PURE__ */ jsxs("div", {
								ref: (el) => {
									if (el) rowRefs.current.set(resource.id, el);
									else rowRefs.current.delete(resource.id);
								},
								className: "relative",
								style: {
									width: totalWidth,
									height
								},
								onPointerDown: (e) => startCreate(e, resource.id),
								"data-sched-resource": resource.id,
								children: [creating?.resourceId === resource.id ? /* @__PURE__ */ jsxs("div", {
									className: "pointer-events-none absolute z-10 rounded-md border whitespace-nowrap border-dashed border-primary bg-primary/10 px-1.5 text-[11px] leading-[22px] font-medium text-primary tabular-nums",
									style: {
										insetInlineStart: xOf(creating.start),
										width: Math.max(8, xOf(creating.end) - xOf(creating.start)),
										top: ROW_PAD_PX,
										height: 22
									},
									children: [
										fmt.time(creating.start),
										" – ",
										fmt.time(creating.end)
									]
								}) : null, bars.map((bar) => {
									const o = bar.occurrence;
									const c = colorOf(o.event.color ?? resource.color);
									const left = xOf(o.start);
									const width = Math.max(6, xOf(o.end) - left - 2);
									const selected = selectedKey === o.key;
									const can = editable(o);
									return /* @__PURE__ */ jsxs("div", {
										className: cn("absolute overflow-hidden rounded-md border-s-[3px] shadow-sm", c.tile, selected && "z-[5] ring-2 ring-foreground/70", preview?.key === o.key && "z-[6] shadow-lg opacity-90", classNames?.event, selected && classNames?.selected),
										"data-selected": selected ? "" : void 0,
										"data-readonly": o.event.readOnly ? "" : void 0,
										style: {
											insetInlineStart: left + 1,
											width,
											top: ROW_PAD_PX + bar.lane * LANE_PX,
											height: 22
										},
										children: [/* @__PURE__ */ jsx(IconName, {
											label: o.event.title,
											children: /* @__PURE__ */ jsx("button", {
												type: "button",
												"data-sched-event": o.key,
												"aria-label": `${eventLabel(o, fmt)}, ${resource.title}`,
												"aria-pressed": selected,
												onPointerDown: (e) => startMove(e, o, "move"),
												onClick: () => click(o),
												onKeyDown: (e) => handleEventKey(e, o, {
													minutes: snapMinutes,
													vertical: false
												}, props) && e.preventDefault(),
												className: cn("flex size-full items-center gap-1 px-1.5 text-start text-[12px] leading-none", FOCUS_RING, can && "cursor-grab"),
												children: renderEvent ? renderEvent(o) : /* @__PURE__ */ jsxs(Fragment, { children: [
													width >= NARROW_BAR_PX ? /* @__PURE__ */ jsx("span", {
														className: "truncate font-medium",
														children: o.event.title
													}) : null,
													o.recurring && width >= NARROW_BAR_PX ? /* @__PURE__ */ jsx(Repeat, {
														className: "size-2.5 shrink-0 opacity-60",
														"aria-hidden": true
													}) : null,
													width >= TIMED_BAR_PX ? /* @__PURE__ */ jsx("span", {
														className: "shrink-0 text-[11px] opacity-70 tabular-nums",
														children: fmt.time(o.start)
													}) : null
												] })
											})
										}), can ? /* @__PURE__ */ jsx("div", {
											className: "absolute inset-y-0 end-0 w-1.5 cursor-ew-resize",
											onPointerDown: (e) => startMove(e, o, "resize-end"),
											"data-sched-resize": "end",
											"aria-hidden": true
										}) : null]
									}, o.key);
								})]
							})]
						}, resource.id);
					})]
				}, group ?? items[0].id))
			]
		})
	});
}
//#endregion
export { ResourceTimeline };
