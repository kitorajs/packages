"use client";
import { addDays, clamp, diffDays, startOfDay } from "../core/time.js";
import { GANTT_ZOOMS, dependencyLinks, dependencyPath, ganttScale, reorderSiblings, rollupTasks, siblingGroup, successorsOf, visibleRows } from "../core/gantt.js";
import { intlFormatter } from "../core/format.js";
import { startGesture } from "../dom/gesture.js";
import { useControllable } from "../react/use-controllable.js";
import { useTodayDate } from "../react/use-today-date.js";
import { FOCUS_RING, colorOf } from "./styles.js";
import { Segmented } from "./segmented.js";
import { DndProvider, DragHandle, applyMove, useSortable } from "@kitora/dnd";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { useDefaultLocale } from "@kitora/primitives/react";
import { directionOf } from "@kitora/keyboard/roving";
import { ChevronRight, Diamond } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Button } from "@kitora/ui/button";
//#region src/ui/gantt.tsx
/** The kinds of edit a Gantt chart reports. */
const GANTT_CHANGE_KINDS = [
	"move",
	"resize-start",
	"resize-end",
	"progress",
	"keyboard"
];
const ZOOM_LABELS = {
	day: "Day",
	week: "Week",
	month: "Month"
};
const HEADER_TIER_PX = 24;
const BAR_INSET_PX = 7;
/**
* Scrolls `el` so `x` px from its inline start is at its start edge. The time axis runs toward the inline end; under
* right to left `scrollLeft` counts down from 0, so the distance is negated there (read from the element at the call,
* so a `dir` change applies).
*/
function scrollInline(el, x) {
	const distance = Math.max(0, x);
	el.scrollLeft = directionOf(el) === "rtl" ? -distance : distance;
}
/** A Gantt chart: a collapsible task list beside dated bars with progress, dependency arrows, today line and zoom, editable by drag and keyboard. */
function Gantt(props) {
	const { tasks, onTaskChange, onLinkCreate, onTasksReorder, locale, className, classNames } = props;
	const [selectedId, setSelectedId] = useControllable({
		value: props.selectedId,
		defaultValue: props.defaultSelectedId,
		onChange: props.onSelectedIdChange,
		controlled: Object.hasOwn(props, "selectedId")
	});
	const onTaskClick = (task) => {
		setSelectedId(task.id);
		props.onTaskClick?.(task);
	};
	const formatLocale = useDefaultLocale(locale);
	const fmt = useMemo(() => props.formatter ?? intlFormatter({ locale: formatLocale }), [props.formatter, formatLocale]);
	const rowHeight = props.rowHeight ?? 32;
	const listWidth = props.listWidth ?? 300;
	const [innerZoom, setInnerZoom] = useState(props.defaultZoom ?? "day");
	const zoom = props.zoom ?? innerZoom;
	const setZoom = (z) => {
		setInnerZoom(z);
		props.onZoomChange?.(z);
	};
	const [innerCollapsed, setInnerCollapsed] = useState(props.defaultCollapsed ?? /* @__PURE__ */ new Set());
	const collapsed = props.collapsed ?? innerCollapsed;
	const toggle = (id) => {
		const next = new Set(collapsed);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		setInnerCollapsed(next);
		props.onCollapsedChange?.(next);
	};
	const [preview, setPreview] = useState();
	const [link, setLink] = useState();
	const hostToday = useTodayDate();
	const today = useMemo(() => props.today ? startOfDay(props.today) : hostToday, [props.today, hostToday]);
	const shown = useMemo(() => rollupTasks(preview ? tasks.map((t) => t.id === preview.id ? {
		...t,
		start: preview.start,
		end: preview.end,
		progress: preview.progress
	} : t) : tasks), [tasks, preview]);
	const scale = useMemo(() => ganttScale(tasks, {
		zoom,
		today,
		locale: formatLocale,
		weekStartsOn: props.weekStartsOn
	}), [
		tasks,
		zoom,
		today,
		formatLocale,
		props.weekStartsOn
	]);
	const rows = useMemo(() => visibleRows(shown, collapsed), [shown, collapsed]);
	const rowOf = useMemo(() => new Map(rows.map((r) => [r.task.id, r])), [rows]);
	const links = useMemo(() => dependencyLinks(shown), [shown]);
	const chain = useMemo(() => selectedId ? successorsOf(shown, selectedId) : /* @__PURE__ */ new Set(), [shown, selectedId]);
	const scrollRef = useRef(null);
	const bodyRef = useRef(null);
	const suppressClick = useRef(false);
	const headerHeight = 48;
	const scrollToToday = () => {
		const el = scrollRef.current;
		if (el) scrollInline(el, scale.x(today) - (el.clientWidth - listWidth) / 3);
	};
	const lastZoom = useRef(void 0);
	useLayoutEffect(() => {
		if (lastZoom.current === zoom) return;
		lastZoom.current = zoom;
		const el = scrollRef.current;
		if (el) scrollInline(el, scale.x(today) - (el.clientWidth - listWidth) / 3);
	}, [
		zoom,
		scale,
		today,
		listWidth
	]);
	const hasChildren = (id) => rowOf.get(id)?.hasChildren ?? tasks.some((t) => t.parentId === id);
	const startDrag = (e, task, kind) => {
		if (e.button !== 0 || !onTaskChange || hasChildren(task.id)) return;
		e.stopPropagation();
		const rtl = directionOf(e.currentTarget) === "rtl";
		const contentX = (clientX) => {
			const r = bodyRef.current?.getBoundingClientRect();
			return r ? rtl ? r.right - clientX : clientX - r.left : 0;
		};
		const downX = contentX(e.clientX);
		const barLeft = scale.x(task.start);
		const barWidth = Math.max(1, scale.x(task.end) - barLeft);
		const progress0 = task.progress ?? 0;
		let latest;
		startGesture(e, {
			onMove: (ev) => {
				const days = Math.round((contentX(ev.clientX) - downX) / scale.dayWidth);
				let start = task.start;
				let end = task.end;
				let progress = progress0;
				if (kind === "move") {
					start = addDays(task.start, days);
					end = addDays(task.end, days);
				} else if (kind === "resize-end") end = task.milestone ? end : addDays(task.end, Math.max(days, 1 - diffDays(task.start, task.end)));
				else if (kind === "resize-start") start = task.milestone ? start : addDays(task.start, Math.min(days, diffDays(task.start, task.end) - 1));
				else progress = clamp((contentX(ev.clientX) - listWidth - barLeft) / barWidth, 0, 1);
				latest = {
					id: task.id,
					start,
					end,
					progress: Math.round(progress * 100) / 100
				};
				setPreview(latest);
			},
			onEnd: (_ev, moved) => {
				setPreview(void 0);
				if (!moved || !latest) return;
				suppressClick.current = true;
				if (latest.start.getTime() === task.start.getTime() && latest.end.getTime() === task.end.getTime() && latest.progress === progress0) return;
				onTaskChange({
					task,
					kind,
					start: latest.start,
					end: latest.end,
					progress: latest.progress
				});
			},
			onCancel: () => setPreview(void 0)
		});
	};
	const startLink = (e, task, row) => {
		if (e.button !== 0 || !onLinkCreate) return;
		e.stopPropagation();
		if (!bodyRef.current) return;
		const x1 = scale.x(task.end);
		const y1 = row.index * rowHeight + rowHeight / 2;
		const rtl = directionOf(e.currentTarget) === "rtl";
		const at = (ev) => {
			const body = bodyRef.current?.getBoundingClientRect();
			return {
				x2: (body ? rtl ? body.right - ev.clientX : ev.clientX - body.left : 0) - listWidth,
				y2: ev.clientY - (body?.top ?? 0)
			};
		};
		startGesture(e, {
			threshold: 2,
			onMove: (ev) => setLink({
				fromId: task.id,
				x1,
				y1,
				...at(ev)
			}),
			onEnd: (ev, moved) => {
				setLink(void 0);
				if (!moved) return;
				const target = document.elementFromPoint(ev.clientX, ev.clientY)?.closest("[data-gantt-task]")?.getAttribute("data-gantt-task");
				if (target && target !== task.id) onLinkCreate(task.id, target);
			},
			onCancel: () => setLink(void 0)
		});
	};
	const onBarKey = (e, task) => {
		if (e.key === "Enter" || e.key === " ") {
			onTaskClick(task);
			e.preventDefault();
			return;
		}
		if (!e.altKey || !onTaskChange || hasChildren(task.id) || e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
		const step = e.key === (directionOf(e.currentTarget) === "rtl" ? "ArrowLeft" : "ArrowRight") ? 1 : -1;
		const start = e.shiftKey ? task.start : addDays(task.start, step);
		const end = e.shiftKey ? diffDays(task.start, task.end) + step >= 1 ? addDays(task.end, step) : task.end : addDays(task.end, step);
		onTaskChange({
			task,
			kind: "keyboard",
			start,
			end,
			progress: task.progress ?? 0
		});
		e.preventDefault();
	};
	const click = (task) => {
		if (suppressClick.current) {
			suppressClick.current = false;
			return;
		}
		onTaskClick(task);
	};
	const onMove = (op) => {
		if (!onTasksReorder || op.from.container !== op.to.container) return;
		const group = op.from.container;
		const siblings = tasks.filter((t) => siblingGroup(t) === group);
		const ordered = applyMove(siblings, op, (t) => t.id);
		onTasksReorder(reorderSiblings(tasks, group, ordered.map((t) => t.id)));
	};
	const siblingIndex = useMemo(() => {
		const counts = /* @__PURE__ */ new Map();
		const out = /* @__PURE__ */ new Map();
		for (const t of tasks) {
			const g = siblingGroup(t);
			const i = counts.get(g) ?? 0;
			out.set(t.id, i);
			counts.set(g, i + 1);
		}
		return out;
	}, [tasks]);
	const todayX = scale.x(today);
	const bodyHeight = rows.length * rowHeight;
	const dateFmt = { format: fmt.shortDate };
	const chart = /* @__PURE__ */ jsx("div", {
		ref: scrollRef,
		className: "relative min-h-0 flex-1 overflow-auto overscroll-contain",
		"data-gantt-scroll": "",
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative",
			style: { width: listWidth + scale.width },
			children: [/* @__PURE__ */ jsxs("div", {
				className: "sticky top-0 z-20 flex border-b bg-background",
				style: { height: headerHeight },
				children: [listWidth > 0 ? /* @__PURE__ */ jsxs("div", {
					className: "sticky start-0 z-10 grid shrink-0 grid-cols-[1fr_56px_40px] items-end border-e bg-background px-2 pb-1 text-[11px] font-medium text-muted-foreground",
					style: { width: listWidth },
					children: [
						/* @__PURE__ */ jsx("span", {
							className: onTasksReorder ? "ps-5" : "",
							children: "Task"
						}),
						/* @__PURE__ */ jsx("span", { children: "Start" }),
						/* @__PURE__ */ jsx("span", {
							className: "text-end",
							children: "Days"
						})
					]
				}) : null, /* @__PURE__ */ jsxs("div", {
					className: "relative",
					style: { width: scale.width },
					"aria-hidden": true,
					children: [scale.top.map((c) => /* @__PURE__ */ jsx("div", {
						className: "absolute top-0 overflow-hidden border-s text-[11px] leading-6 font-semibold",
						style: {
							insetInlineStart: c.x,
							width: c.width,
							height: HEADER_TIER_PX
						},
						children: /* @__PURE__ */ jsx("span", {
							className: "sticky px-1.5 whitespace-nowrap",
							style: { insetInlineStart: listWidth },
							children: c.label
						})
					}, c.key)), scale.bottom.map((c) => /* @__PURE__ */ jsx(TruncatedText, {
						measure: "rest",
						render: /* @__PURE__ */ jsx("div", {}),
						className: cn("absolute border-t border-s text-center text-[10px] leading-6 text-muted-foreground tabular-nums", c.weekend && "bg-muted/50", c.today && "font-semibold text-primary"),
						style: {
							insetInlineStart: c.x,
							width: c.width,
							top: HEADER_TIER_PX,
							height: HEADER_TIER_PX
						},
						children: c.label
					}, c.key))]
				})]
			}), /* @__PURE__ */ jsxs("div", {
				ref: bodyRef,
				className: "relative",
				style: { height: bodyHeight },
				children: [
					/* @__PURE__ */ jsx(GanttGrid, {
						scale,
						listWidth,
						height: bodyHeight,
						todayX
					}),
					/* @__PURE__ */ jsxs("svg", {
						className: "pointer-events-none absolute top-0 overflow-visible rtl:-scale-x-100",
						style: {
							insetInlineStart: listWidth,
							width: scale.width,
							height: bodyHeight
						},
						"aria-hidden": true,
						children: [
							/* @__PURE__ */ jsxs("defs", { children: [
								/* @__PURE__ */ jsx("marker", {
									id: "gantt-arrow",
									viewBox: "0 0 8 8",
									refX: "7",
									refY: "4",
									markerWidth: "7",
									markerHeight: "7",
									orient: "auto-start-reverse",
									children: /* @__PURE__ */ jsx("path", {
										d: "M0,0 L8,4 L0,8 z",
										className: "fill-muted-foreground"
									})
								}),
								/* @__PURE__ */ jsx("marker", {
									id: "gantt-arrow-bad",
									viewBox: "0 0 8 8",
									refX: "7",
									refY: "4",
									markerWidth: "7",
									markerHeight: "7",
									orient: "auto-start-reverse",
									children: /* @__PURE__ */ jsx("path", {
										d: "M0,0 L8,4 L0,8 z",
										className: "fill-rose-500"
									})
								}),
								/* @__PURE__ */ jsx("marker", {
									id: "gantt-arrow-hot",
									viewBox: "0 0 8 8",
									refX: "7",
									refY: "4",
									markerWidth: "7",
									markerHeight: "7",
									orient: "auto-start-reverse",
									children: /* @__PURE__ */ jsx("path", {
										d: "M0,0 L8,4 L0,8 z",
										className: "fill-primary"
									})
								})
							] }),
							links.map((l) => {
								const from = rowOf.get(l.from);
								const to = rowOf.get(l.to);
								const a = shown.find((t) => t.id === l.from);
								const b = shown.find((t) => t.id === l.to);
								if (!from || !to || !a || !b) return null;
								const hot = selectedId !== void 0 && (l.from === selectedId || chain.has(l.from));
								const d = dependencyPath(scale.x(a.end), from.index * rowHeight + rowHeight / 2, scale.x(b.start) - (b.milestone ? 6 : 0), to.index * rowHeight + rowHeight / 2, rowHeight);
								return /* @__PURE__ */ jsx("path", {
									d,
									fill: "none",
									strokeWidth: hot ? 1.75 : 1.25,
									className: l.violated ? "stroke-rose-500" : hot ? "stroke-primary" : "stroke-muted-foreground/70",
									markerEnd: `url(#${l.violated ? "gantt-arrow-bad" : hot ? "gantt-arrow-hot" : "gantt-arrow"})`,
									"data-gantt-link": `${l.from}>${l.to}`
								}, `${l.from}>${l.to}`);
							}),
							link ? /* @__PURE__ */ jsx("path", {
								d: `M${link.x1},${link.y1} L${link.x2},${link.y2}`,
								className: "stroke-primary",
								strokeWidth: 1.5,
								strokeDasharray: "4 3",
								fill: "none",
								markerEnd: "url(#gantt-arrow-hot)"
							}) : null
						]
					}),
					/* @__PURE__ */ jsx("div", {
						role: "treegrid",
						"aria-label": "Tasks",
						"aria-rowcount": rows.length,
						children: rows.map((row) => {
							const t = row.task;
							const summary = row.hasChildren;
							const x = scale.x(t.start);
							const w = Math.max(t.milestone ? 0 : 3, scale.x(t.end) - x);
							const c = colorOf(t.color);
							const selected = selectedId === t.id;
							const days = Math.max(0, diffDays(t.start, t.end));
							const editable = Boolean(onTaskChange) && !summary;
							return /* @__PURE__ */ jsxs("div", {
								className: cn("group/row absolute inset-x-0 flex hover:bg-muted/40", selected && "bg-primary/5", classNames?.row, selected && classNames?.selected),
								"data-selected": selected ? "" : void 0,
								style: {
									top: row.index * rowHeight,
									height: rowHeight
								},
								role: "row",
								"aria-level": row.depth + 1,
								"aria-expanded": summary ? !collapsed.has(t.id) : void 0,
								"aria-selected": selected,
								children: [listWidth > 0 ? /* @__PURE__ */ jsx(ListCell, {
									row,
									index: siblingIndex.get(t.id) ?? 0,
									width: listWidth,
									sortable: Boolean(onTasksReorder),
									collapsed: collapsed.has(t.id),
									onToggle: () => toggle(t.id),
									onSelect: () => onTaskClick(t),
									start: dateFmt.format(t.start),
									days: t.milestone ? "◆" : String(days)
								}) : null, /* @__PURE__ */ jsx("div", {
									className: "relative shrink-0",
									style: { width: scale.width },
									role: "gridcell",
									children: t.milestone ? /* @__PURE__ */ jsxs("button", {
										type: "button",
										"data-gantt-task": t.id,
										"aria-label": `${t.name}, milestone, ${dateFmt.format(t.start)}`,
										"aria-pressed": selected,
										onPointerDown: (e) => startDrag(e, t, "move"),
										onClick: () => click(t),
										onKeyDown: (e) => onBarKey(e, t),
										className: cn("absolute top-1/2 flex size-4 -translate-x-1/2 -translate-y-1/2 items-center justify-center rtl:translate-x-1/2", FOCUS_RING, editable && "cursor-grab"),
										style: { insetInlineStart: x },
										children: [/* @__PURE__ */ jsx(Diamond, {
											className: cn("size-4 fill-current", c.fg, selected && "drop-shadow-[0_0_0_2px_var(--foreground)]"),
											"aria-hidden": true
										}), /* @__PURE__ */ jsx("span", {
											className: "pointer-events-none absolute start-5 text-[12px] font-medium whitespace-nowrap",
											children: t.name
										})]
									}) : summary ? /* @__PURE__ */ jsxs("div", {
										"data-gantt-task": t.id,
										className: "absolute",
										style: {
											insetInlineStart: x,
											width: w,
											top: 11,
											height: rowHeight - 22
										},
										children: [
											/* @__PURE__ */ jsx("div", { className: "absolute inset-x-0 top-0 h-[6px] rounded-sm bg-foreground/75" }),
											/* @__PURE__ */ jsx("div", { className: "absolute top-0 left-0 h-[10px] w-[6px] bg-foreground/75 [clip-path:polygon(0_0,100%_0,0_100%)]" }),
											/* @__PURE__ */ jsx("div", { className: "absolute top-0 right-0 h-[10px] w-[6px] bg-foreground/75 [clip-path:polygon(0_0,100%_0,100%_100%)]" }),
											/* @__PURE__ */ jsxs("span", {
												className: "pointer-events-none absolute top-[-1px] start-full ms-2 text-[11px] font-medium whitespace-nowrap text-muted-foreground tabular-nums",
												children: [Math.round((t.progress ?? 0) * 100), "%"]
											})
										]
									}) : /* @__PURE__ */ jsxs("div", {
										className: cn("absolute rounded-[5px] shadow-sm", c.track, selected && "ring-2 ring-foreground/70 ring-offset-1 ring-offset-background", chain.has(t.id) && !selected && "ring-1 ring-primary/60", preview?.id === t.id && "z-10 shadow-md", classNames?.bar),
										style: {
											insetInlineStart: x,
											width: w,
											top: BAR_INSET_PX,
											height: rowHeight - 14
										},
										children: [
											/* @__PURE__ */ jsx("div", {
												className: cn("pointer-events-none absolute inset-y-0 start-0 rounded-[5px]", c.solid),
												style: { width: `${Math.round((t.progress ?? 0) * 100)}%` }
											}),
											/* @__PURE__ */ jsx("button", {
												type: "button",
												"data-gantt-task": t.id,
												"aria-label": `${t.name}, ${dateFmt.format(t.start)} to ${dateFmt.format(addDays(t.end, -1))}, ${days} days, ${Math.round((t.progress ?? 0) * 100)}% done`,
												"aria-pressed": selected,
												onPointerDown: (e) => startDrag(e, t, "move"),
												onClick: () => click(t),
												onKeyDown: (e) => onBarKey(e, t),
												className: cn("relative flex size-full items-center overflow-hidden rounded-[5px] px-1.5 text-start text-[11px] font-medium", FOCUS_RING, editable && "cursor-grab active:cursor-grabbing", "text-foreground"),
												children: w > 60 ? /* @__PURE__ */ jsx(TruncatedText, {
													measure: "rest",
													className: "rounded-sm bg-background/90 px-1 leading-4 text-foreground",
													children: t.name
												}) : null
											}),
											w <= 60 ? /* @__PURE__ */ jsx("span", {
												className: "pointer-events-none absolute top-0 start-full ms-2 text-[11px] leading-[18px] font-medium whitespace-nowrap",
												children: t.name
											}) : null,
											editable ? /* @__PURE__ */ jsxs(Fragment, { children: [
												/* @__PURE__ */ jsx("div", {
													className: "absolute inset-y-0 -start-0.5 w-2 cursor-ew-resize",
													onPointerDown: (e) => startDrag(e, t, "resize-start"),
													"data-gantt-resize": "start",
													"aria-hidden": true
												}),
												/* @__PURE__ */ jsx("div", {
													className: "absolute inset-y-0 -end-0.5 w-2 cursor-ew-resize",
													onPointerDown: (e) => startDrag(e, t, "resize-end"),
													"data-gantt-resize": "end",
													"aria-hidden": true
												}),
												/* @__PURE__ */ jsx("div", {
													className: "absolute -bottom-[5px] size-0 -translate-x-1/2 rtl:translate-x-1/2 cursor-ew-resize border-x-[5px] border-b-[6px] border-x-transparent border-b-foreground/70 opacity-0 group-hover/row:opacity-100",
													style: { insetInlineStart: `${(t.progress ?? 0) * 100}%` },
													onPointerDown: (e) => startDrag(e, t, "progress"),
													"data-gantt-progress": "",
													"aria-hidden": true
												})
											] }) : null,
											onLinkCreate ? /* @__PURE__ */ jsx("div", {
												className: "absolute top-1/2 -end-3 size-2.5 -translate-y-1/2 cursor-crosshair rounded-full border-2 border-primary bg-background opacity-0 group-hover/row:opacity-100",
												onPointerDown: (e) => startLink(e, t, row),
												"data-gantt-link-handle": "",
												"aria-hidden": true
											}) : null
										]
									})
								})]
							}, t.id);
						})
					})
				]
			})]
		})
	});
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex h-full min-h-0 flex-col bg-background text-[13px]", classNames?.root, className),
		"data-gantt": "",
		children: [props.hideToolbar ? null : /* @__PURE__ */ jsxs("div", {
			className: "flex min-h-10 flex-wrap items-center gap-2 border-b px-2 py-1.5",
			role: "toolbar",
			"aria-label": "Gantt",
			children: [
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "outline",
					size: "sm",
					className: "text-[12px]",
					onClick: scrollToToday,
					children: "Today"
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "text-[12px] text-muted-foreground tabular-nums",
					children: [
						tasks.length,
						" tasks · ",
						links.filter((l) => l.violated).length ? /* @__PURE__ */ jsxs("span", {
							className: "font-medium text-rose-700 dark:text-rose-400",
							children: [links.filter((l) => l.violated).length, " conflicts"]
						}) : "no conflicts"
					]
				}),
				/* @__PURE__ */ jsxs("div", {
					className: "ms-auto flex items-center gap-2",
					children: [props.toolbarExtra, /* @__PURE__ */ jsx(Segmented, {
						value: zoom,
						options: GANTT_ZOOMS,
						onChange: setZoom,
						labels: ZOOM_LABELS,
						label: "Zoom"
					})]
				})
			]
		}), onTasksReorder ? /* @__PURE__ */ jsx(DndProvider, {
			onMove,
			children: chart
		}) : chart]
	});
}
/** Weekend shading (day zoom), unit lines and the today line, under the bars. */
function GanttGrid({ scale, listWidth, height, todayX }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "pointer-events-none absolute top-0",
		style: {
			insetInlineStart: listWidth,
			width: scale.width,
			height
		},
		"aria-hidden": true,
		children: [scale.bottom.map((c) => /* @__PURE__ */ jsx("div", {
			className: cn("absolute top-0 bottom-0 border-s border-border/50", c.weekend && "bg-muted/40"),
			style: {
				insetInlineStart: c.x,
				width: c.width
			}
		}, c.key)), /* @__PURE__ */ jsx("div", {
			className: "absolute top-0 bottom-0 z-[1] border-s-2 border-rose-500",
			style: { insetInlineStart: todayX },
			"data-gantt-today": "",
			children: /* @__PURE__ */ jsx("span", { className: "absolute -top-px -start-1 size-2 rounded-full bg-rose-500" })
		})]
	});
}
/** The task list cell of one row: grip (when sortable), caret, name, start, duration. */
function ListCell({ row, index, width, sortable, collapsed, onToggle, onSelect, start, days }) {
	const t = row.task;
	const body = /* @__PURE__ */ jsxs(Fragment, { children: [
		/* @__PURE__ */ jsxs("span", {
			className: "flex min-w-0 items-center gap-1",
			style: { paddingInlineStart: row.depth * 14 },
			children: [
				row.hasChildren ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onToggle,
					"aria-label": collapsed ? `Expand ${t.name}` : `Collapse ${t.name}`,
					className: cn("flex size-5 shrink-0 items-center justify-center rounded hover:bg-muted", FOCUS_RING),
					children: /* @__PURE__ */ jsx(ChevronRight, { className: cn("size-3.5 transition-transform rtl:-scale-x-100", !collapsed && "rotate-90") })
				}) : /* @__PURE__ */ jsx("span", { className: "size-5 shrink-0" }),
				/* @__PURE__ */ jsx(TruncatedText, {
					measure: "rest",
					render: /* @__PURE__ */ jsx("button", {
						type: "button",
						onClick: onSelect
					}),
					className: cn("rounded text-start", row.hasChildren && "font-semibold", FOCUS_RING),
					children: t.name
				}),
				t.assignee ? /* @__PURE__ */ jsx("span", {
					className: "ms-auto shrink-0 rounded bg-muted px-1 text-[10px] text-muted-foreground",
					children: t.assignee
				}) : null
			]
		}),
		/* @__PURE__ */ jsx(TruncatedText, {
			measure: "rest",
			className: "text-[12px] text-muted-foreground tabular-nums",
			children: start
		}),
		/* @__PURE__ */ jsx("span", {
			className: "text-end text-[12px] text-muted-foreground tabular-nums",
			children: days
		})
	] });
	const className = "sticky start-0 z-10 grid shrink-0 grid-cols-[1fr_56px_40px] items-center gap-1 border-e bg-background px-2 group-hover/row:bg-muted";
	if (!sortable) return /* @__PURE__ */ jsx("div", {
		className,
		style: { width },
		role: "gridcell",
		children: body
	});
	return /* @__PURE__ */ jsx(SortableCell, {
		id: t.id,
		index,
		group: siblingGroup(t),
		className,
		width,
		label: t.name,
		children: body
	});
}
function SortableCell({ id, index, group, className, width, label, children }) {
	const { ref, isDragging } = useSortable({
		id,
		container: group,
		index,
		data: id,
		axis: "y"
	});
	return /* @__PURE__ */ jsxs("div", {
		ref,
		"data-item": id,
		className: cn(className, "grid-cols-[16px_1fr_56px_40px]", isDragging && "opacity-40"),
		style: { width },
		role: "gridcell",
		children: [/* @__PURE__ */ jsx(DragHandle, {
			label: `Drag ${label}`,
			className: "-ms-1 size-4"
		}), children]
	});
}
//#endregion
export { GANTT_CHANGE_KINDS, Gantt };
