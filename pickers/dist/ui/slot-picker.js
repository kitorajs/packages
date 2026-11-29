"use client";
import { dateFormatter } from "../core/intl.js";
import { addDays, formatIsoDate } from "../core/date.js";
import { formatDateRange } from "../core/range.js";
import { offsetMinutesAt } from "../core/zone.js";
import { groupSlotsByDayPart } from "../core/slots.js";
import { formatOffset, zoneCity } from "../core/timezone.js";
import { useSlotPicker } from "../react/use-slot-picker.js";
import { usePickersMessages } from "./messages.js";
import { CALENDAR_CELL_RADIUS, CALENDAR_MARK, CALENDAR_MARK_EDGE, CALENDAR_MARK_HOVER } from "./parts.js";
import { Calendar } from "./calendar.js";
import { TimeZonePicker } from "./timezone-picker.js";
import { createContext, useContext, useMemo } from "react";
import { useCurrentTime } from "@kitora/primitives/react";
import { BUTTON_HIT_AREA_CLASS, Button } from "@kitora/ui/button";
import { cn } from "@kitora/ui/utils";
import { interpolate } from "@kitora/i18n/core";
import { ChevronLeft, ChevronRight, GlobeIcon, LockIcon } from "lucide-react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { SegmentedControl } from "@kitora/ui/segmented-control";
//#region src/ui/slot-picker.tsx
const SlotPickerContext = /* @__PURE__ */ createContext(null);
/** The slot picker state from the nearest `SlotPicker.Root` or `.Provider`; throws outside one so a misplaced part fails loudly. */
function useSlotPickerContext() {
	const state = useContext(SlotPickerContext);
	if (!state) throw new Error("SlotPicker parts must sit inside <SlotPicker.Root> or <SlotPicker.Provider>");
	return state;
}
const MINUTES_PER_HOUR = 60;
/** "30 min", "1 h", "1 h 30 min" from the catalog. */
function formatSlotDuration(minutes, msg) {
	if (minutes < MINUTES_PER_HOUR) return interpolate(msg.durationMinutes, { count: String(minutes) });
	const hours = Math.floor(minutes / MINUTES_PER_HOUR);
	const rest = minutes % MINUTES_PER_HOUR;
	return rest === 0 ? interpolate(msg.durationHours, { count: String(hours) }) : interpolate(msg.slotDurationHoursMinutes, {
		hours: String(hours),
		minutes: String(rest)
	});
}
const DAY_PART_KEYS = {
	morning: "slotMorning",
	afternoon: "slotAfternoon",
	evening: "slotEvening"
};
/** A slot's visible time and its accessible name (with the seats left under `capacity`). */
function slotText(state, slot, msg) {
	const time = state.formatTime(slot.start);
	if (!state.capacity || slot.remaining === void 0) return {
		time,
		seats: null,
		label: time
	};
	const count = String(slot.remaining);
	return {
		time,
		seats: interpolate(msg.slotSeatsLeft, { count }),
		label: interpolate(msg.slotWithSeats, {
			time,
			count
		})
	};
}
/** Shares a `useSlotPicker` state with the parts, drawing nothing of its own. */
function SlotPickerProvider({ state, children }) {
	return /* @__PURE__ */ jsx(SlotPickerContext.Provider, {
		value: state,
		children
	});
}
function Frame({ state, children, className, "aria-label": ariaLabel }) {
	const msg = usePickersMessages();
	const picked = state.slot ? interpolate(msg.slotSelected, { time: `${formatIsoDate(state.date ?? state.today, state.locale, {
		weekday: "long",
		month: "long",
		day: "numeric"
	})} ${state.formatTime(state.slot.start)}` }) : "";
	return /* @__PURE__ */ jsx(SlotPickerContext.Provider, {
		value: state,
		children: /* @__PURE__ */ jsxs("div", {
			role: "group",
			"aria-label": ariaLabel ?? msg.slotPicker,
			"data-slot": "slot-picker",
			"data-layout": state.layout,
			"aria-busy": state.loading || void 0,
			className: cn("flex min-w-0 flex-col gap-3 text-[13px]", className),
			children: [children, /* @__PURE__ */ jsx("span", {
				role: "status",
				className: "sr-only",
				children: picked
			})]
		})
	});
}
function OwnedRoot({ children, className, "aria-label": ariaLabel, ...options }) {
	const state = useSlotPicker(options);
	return /* @__PURE__ */ jsx(Frame, {
		state,
		className,
		"aria-label": ariaLabel,
		children
	});
}
/** Owns the state (the hook's options) or shares one (`state`), and draws the group the parts sit in. */
function SlotPickerRoot(props) {
	if (props.state) return /* @__PURE__ */ jsx(Frame, {
		state: props.state,
		className: props.className,
		"aria-label": props["aria-label"],
		children: props.children
	});
	return /* @__PURE__ */ jsx(OwnedRoot, { ...props });
}
/** The meeting lengths as a radio group; nothing with a single length. */
function SlotPickerDurations({ className }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	if (state.durations.length < 2) return null;
	return /* @__PURE__ */ jsx(SegmentedControl, {
		semantics: "radio",
		size: "xs",
		"aria-label": msg.slotDuration,
		"data-slot": "slot-picker-durations",
		disabled: state.disabled,
		value: String(state.duration),
		onValueChange: (v) => state.setDuration(Number(v)),
		options: state.durations.map((d) => ({
			value: String(d),
			label: formatSlotDuration(d, msg)
		})),
		className: cn("w-fit", className)
	});
}
const HOUR_CYCLES = [12, 24];
/** The 12 h / 24 h switch; nothing unless `hourCycle="toggle"`. */
function SlotPickerHourCycle({ className }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	if (!state.hourCycleToggle) return null;
	return /* @__PURE__ */ jsx(SegmentedControl, {
		semantics: "radio",
		size: "xs",
		"aria-label": msg.slotClock,
		"data-slot": "slot-picker-hour-cycle",
		value: String(state.hourCycle ?? 12),
		onValueChange: (v) => state.setHourCycle(v === "24" ? 24 : 12),
		options: HOUR_CYCLES.map((c) => ({
			value: String(c),
			label: c === 12 ? msg.slotHour12 : msg.slotHour24
		})),
		className: cn("w-fit", className)
	});
}
/** The invitee's zone: a `TimeZonePicker`, or the zone shown fixed with a lock; nothing with `zonePicker={false}`. */
function SlotPickerZoneSelect({ className, zones, labels }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	const nowMs = useCurrentTime();
	if (state.zonePicker === false) return null;
	if (state.zonePicker === "locked") return /* @__PURE__ */ jsxs("span", {
		"data-slot": "slot-picker-zone-locked",
		className: cn("inline-flex items-center gap-1.5 text-[12px] text-muted-foreground", className),
		children: [
			/* @__PURE__ */ jsx(GlobeIcon, {
				size: 13,
				"aria-hidden": true
			}),
			interpolate(msg.timeZoneLocked, { zone: `${zoneCity(state.timeZone)} (${formatOffset(offsetMinutesAt(state.slot?.start ?? nowMs, state.timeZone))})` }),
			/* @__PURE__ */ jsx(LockIcon, {
				size: 12,
				"aria-hidden": true
			})
		]
	});
	return /* @__PURE__ */ jsx(TimeZonePicker, {
		value: state.timeZone,
		onChange: state.setTimeZone,
		locale: state.locale,
		zones: zones ?? state.timeZones,
		labels: {
			trigger: msg.timeZone,
			...labels
		},
		disabled: state.disabled,
		className: cn("h-7 max-w-full", className)
	});
}
/** Its `attach` never fetches: the slot picker loads the page itself. */
const DETACHED = () => () => void 0;
/** The day data a slot picker's calendar reads: available days marked, the rest of the page blocked with a reason, no label row. */
function useSlotDayData(state, msg) {
	const { dayStatus, loading, loadError, refresh, page } = state;
	return useMemo(() => ({
		enabled: true,
		labels: false,
		get: (iso) => {
			const status = dayStatus(iso);
			if (status === "available") return { tone: "positive" };
			return status === "none" ? {
				disabled: true,
				reason: msg.slotNoTimes
			} : void 0;
		},
		loading,
		isLoading: (month) => loading && month.slice(0, 7) === page.slice(0, 7),
		error: loadError !== null,
		retry: refresh,
		attach: DETACHED
	}), [
		dayStatus,
		loading,
		loadError,
		refresh,
		page,
		msg.slotNoTimes
	]);
}
/** Tinted day with slots, in the calendar slot's mark colour; days without stay plain (no strike-through: "no times" is not "forbidden"). */
const AVAILABLE_DAY = /* @__PURE__ */ cn(CALENDAR_MARK, CALENDAR_MARK_HOVER, "font-semibold");
/** The month (the pickers `Calendar`): days with slots marked, the others blocked with a reason; a pick shows that day's slots. */
function SlotPickerCalendar({ className, classNames, "aria-label": ariaLabel }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	const source = useSlotDayData(state, msg);
	return /* @__PURE__ */ jsxs(Calendar.Root, {
		mode: "single",
		value: state.date,
		onChange: state.selectDate,
		month: state.page,
		onMonthChange: state.goToPage,
		min: state.today,
		max: state.horizonDate,
		today: state.today,
		locale: state.locale,
		weekStartsOn: state.weekStart,
		outsideDays: "hidden",
		fixedWeeks: false,
		dayDataSource: source,
		"aria-label": ariaLabel ?? msg.chooseDate,
		className,
		classNames,
		children: [
			/* @__PURE__ */ jsxs(Calendar.Header, { children: [
				/* @__PURE__ */ jsx(Calendar.PrevButton, {}),
				/* @__PURE__ */ jsx(Calendar.Caption, { drill: false }),
				/* @__PURE__ */ jsx(Calendar.NextButton, {})
			] }),
			/* @__PURE__ */ jsx(Calendar.Grid, { children: (d) => {
				const available = d.datum?.tone === "positive";
				return /* @__PURE__ */ jsx(Calendar.Day, {
					day: d,
					attributes: { "data-available": available || void 0 },
					className: cn("no-underline", available && !d.selected && AVAILABLE_DAY)
				});
			} }),
			/* @__PURE__ */ jsx(Calendar.Reason, {})
		]
	});
}
/**
* A slot button's look. It is a time on the calendar, so its corner, its picked fill and its mark colour follow the
* design language's `calendar` slot (a language draws slots like its calendar cells and time options, not like its
* buttons). With no language, or Kitora's, every value is the outline and solid button it was drawn with before, so
* the default look is unchanged: the size, the type, the press nudge, the 44 px touch target and the focus ring.
*/
const SLOT_BUTTON = /* @__PURE__ */ cn("relative inline-flex min-h-8 w-full shrink-0 flex-col items-center justify-center gap-0 border px-3 py-1 font-[var(--font-sans)] text-[13px] font-semibold tracking-[-0.005em] whitespace-nowrap tabular-nums select-none", CALENDAR_CELL_RADIUS, "transition-[background,border-color,color,box-shadow,transform] duration-150 outline-none disabled:pointer-events-none disabled:opacity-50", "active:translate-y-px motion-reduce:transition-none motion-reduce:active:translate-y-0", BUTTON_HIT_AREA_CLASS, "focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background");
/** A free slot: the calendar's mark colour as text and edge on the card (Kitora's `text-primary`, `border-primary/40`, a 5% fill under the pointer). */
const SLOT_FREE = /* @__PURE__ */ cn("bg-card text-[color:var(--dk-calendar-mark,var(--primary))] shadow-[0_1px_1px_0_rgb(0_0_0/0.03)] hover:border-[color:var(--dk-calendar-mark,var(--primary))] hover:bg-[color:color-mix(in_oklab,var(--dk-calendar-mark,var(--primary))_5%,transparent)]", CALENDAR_MARK_EDGE);
/** The picked slot: the calendar's selected fill and its text colour (Kitora's solid primary button). */
const SLOT_PICKED = "border-transparent bg-[color:var(--dk-calendar-selected,var(--primary))] text-[color:var(--dk-calendar-selected-fg,var(--primary-foreground))] shadow-[inset_0_1px_0_0_oklch(1_0_0/0.10),0_1px_2px_0_rgb(0_0_0/0.08)] hover:bg-[color:color-mix(in_oklab,var(--dk-calendar-selected,var(--primary))_90%,transparent)] active:bg-[color:var(--dk-calendar-selected,var(--primary))]";
/** One slot button: the time (and the seats left), pressed when picked, a roving tab stop. */
function SlotButton({ slot, column, className }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	const selected = state.slot?.id === slot.id;
	const flat = column.flat();
	const text = slotText(state, slot, msg);
	return /* @__PURE__ */ jsxs("button", {
		type: "button",
		id: state.slotDomId(slot),
		"aria-pressed": selected,
		"aria-label": text.seats ? text.label : void 0,
		"data-slot": "slot-picker-slot",
		"data-start": String(slot.start),
		"data-selected": selected || void 0,
		tabIndex: state.isTabStop(slot, flat) ? 0 : -1,
		disabled: state.disabled,
		onClick: () => state.selectSlot(selected ? null : slot),
		onFocus: () => state.setFocusedSlot(slot),
		onKeyDown: (e) => state.slotKeyDown(e, column, slot),
		className: cn(SLOT_BUTTON, selected ? SLOT_PICKED : SLOT_FREE, className),
		children: [text.time, text.seats ? /* @__PURE__ */ jsx("span", {
			className: cn("text-[10px] font-normal", selected ? "text-[color:var(--dk-calendar-selected-fg,var(--primary-foreground))]" : "text-muted-foreground"),
			children: text.seats
		}) : null]
	});
}
/** The picked day's start times, as a list or in day-part groups. */
function SlotPickerSlots({ className, classNames, grouped, renderSlot, empty }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	if (!state.date) return /* @__PURE__ */ jsx("p", {
		"data-slot": "slot-picker-slots",
		className: cn("text-[12px] text-muted-foreground", className),
		children: empty ?? msg.slotPickDay
	});
	const heading = formatIsoDate(state.date, state.locale, {
		weekday: "long",
		month: "short",
		day: "numeric"
	});
	const groups = grouped ?? state.groupByDayPart ? groupSlotsByDayPart(state.slots, state.timeZone).map((g) => ({
		id: g.part,
		label: msg[DAY_PART_KEYS[g.part]],
		slots: g.slots
	})) : [{
		id: "all",
		label: "",
		slots: state.slots
	}];
	const column = [state.slots];
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "slot-picker-slots",
		className: cn("flex min-h-0 flex-col gap-2", className, classNames?.root),
		children: [/* @__PURE__ */ jsx("h4", {
			className: cn("text-[13px] font-semibold", classNames?.heading),
			children: heading
		}), state.slots.length === 0 ? /* @__PURE__ */ jsx("p", {
			className: "text-[12px] text-muted-foreground",
			children: msg.slotNoneLeft
		}) : /* @__PURE__ */ jsx("div", {
			className: "flex min-h-0 flex-col gap-2 overflow-y-auto pe-1",
			children: groups.map((g) => /* @__PURE__ */ jsxs("div", {
				className: classNames?.group,
				children: [g.label ? /* @__PURE__ */ jsx("p", {
					"aria-hidden": "true",
					className: "mb-1 text-[10px] font-semibold tracking-wide text-muted-foreground uppercase",
					children: g.label
				}) : null, /* @__PURE__ */ jsx("ul", {
					"aria-label": g.label ? interpolate(msg.slotPartTimes, { part: g.label }) : msg.slotTimes,
					className: "flex flex-col gap-1.5",
					children: g.slots.map((s) => /* @__PURE__ */ jsx("li", { children: renderSlot ? renderSlot(s, state.slot?.id === s.id) : /* @__PURE__ */ jsx(SlotButton, {
						slot: s,
						column,
						className: classNames?.slot
					}) }, s.id))
				})]
			}, g.id))
		})]
	});
}
/** "Nov 9 – 15, 2026": the week's first and last day as one range. */
function weekCaption(first, locale) {
	const fmt = dateFormatter(locale, {
		month: "short",
		day: "numeric",
		year: "numeric",
		timeZone: "UTC"
	});
	return formatDateRange(fmt, /* @__PURE__ */ new Date(`${first}T12:00:00Z`), /* @__PURE__ */ new Date(`${addDays(first, 6)}T12:00:00Z`));
}
/** The week layout: week paging and seven day columns of slots (the arrows move within and across days). */
function SlotPickerWeek({ className }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	const columns = state.days.map((d) => state.slotsOn(d));
	const caption = weekCaption(state.page, state.locale);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "slot-picker-week",
		className: cn("flex min-w-0 flex-col gap-2", className),
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex h-7 items-center justify-between gap-1",
			children: [
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "icon-sm",
					"aria-label": msg.previousWeek,
					disabled: !state.canPrev,
					onClick: state.prev,
					className: "text-muted-foreground hover:text-foreground disabled:opacity-30",
					children: /* @__PURE__ */ jsx(ChevronLeft, {
						size: 14,
						className: "rtl:rotate-180"
					})
				}),
				/* @__PURE__ */ jsx("span", {
					"aria-live": "polite",
					className: "font-medium",
					children: caption
				}),
				/* @__PURE__ */ jsx(Button, {
					type: "button",
					variant: "ghost",
					size: "icon-sm",
					"aria-label": msg.nextWeek,
					disabled: !state.canNext,
					onClick: state.next,
					className: "text-muted-foreground hover:text-foreground disabled:opacity-30",
					children: /* @__PURE__ */ jsx(ChevronRight, {
						size: 14,
						className: "rtl:rotate-180"
					})
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			className: "relative w-full overflow-x-auto pb-1 [contain:inline-size]",
			children: /* @__PURE__ */ jsx("div", {
				className: "grid min-w-[36rem] grid-cols-7 gap-1.5",
				children: state.days.map((d, i) => {
					const slots = columns[i] ?? [];
					const name = formatIsoDate(d, state.locale, {
						weekday: "long",
						month: "long",
						day: "numeric"
					});
					return /* @__PURE__ */ jsxs("div", {
						role: "group",
						"aria-label": name,
						"data-slot": "slot-picker-day",
						"data-date": d,
						"data-today": d === state.today || void 0,
						className: "flex min-w-0 flex-col gap-1.5",
						children: [/* @__PURE__ */ jsxs("div", {
							"aria-hidden": "true",
							className: cn("flex flex-col items-center rounded-md py-1 leading-tight", d === state.today && "bg-muted"),
							children: [/* @__PURE__ */ jsx("span", {
								className: "text-[10px] font-medium tracking-wide text-muted-foreground uppercase",
								children: formatIsoDate(d, state.locale, { weekday: "short" })
							}), /* @__PURE__ */ jsx("span", {
								className: "text-[14px] font-semibold tabular-nums",
								children: formatIsoDate(d, state.locale, { day: "numeric" })
							})]
						}), slots.length === 0 ? /* @__PURE__ */ jsxs("p", {
							className: "text-center text-[11px] text-muted-foreground",
							children: [/* @__PURE__ */ jsx("span", {
								"aria-hidden": "true",
								children: "–"
							}), /* @__PURE__ */ jsx("span", {
								className: "sr-only",
								children: state.loading ? msg.slotLoading : msg.slotNoTimes
							})]
						}) : /* @__PURE__ */ jsx("ul", {
							"aria-label": msg.slotTimes,
							className: "flex flex-col gap-1",
							children: slots.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(SlotButton, {
								slot: s,
								column: columns,
								className: "px-1 text-[12px]"
							}) }, s.id))
						})]
					}, d);
				})
			})
		})]
	});
}
/** Jumps to the first day with slots after the picked one (paging forward as far as the horizon allows). */
function SlotPickerNextAvailable({ className, children }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsxs(Button, {
		type: "button",
		variant: "outline",
		size: "xs",
		"data-slot": "slot-picker-next-available",
		disabled: state.disabled || state.loading,
		onClick: state.nextAvailable,
		className: cn("w-fit", className),
		children: [children ?? msg.slotNextAvailable, /* @__PURE__ */ jsx(ChevronRight, {
			size: 12,
			className: "rtl:rotate-180",
			"aria-hidden": true
		})]
	});
}
/** The line under the picker: loading, a page with no times (with Next available), nothing within reach, or a failed load. */
function SlotPickerStatus({ className, errors }) {
	const state = useSlotPickerContext();
	const msg = usePickersMessages();
	const showErrors = errors ?? state.layout === "week";
	const base = cn("flex min-h-5 flex-wrap items-center gap-2 text-[12px] text-muted-foreground", className);
	if (state.loadError !== null) {
		if (!showErrors) return null;
		return /* @__PURE__ */ jsxs("p", {
			role: "alert",
			"data-slot": "slot-picker-status",
			className: cn(base, "text-destructive"),
			children: [msg.slotLoadError, /* @__PURE__ */ jsx(Button, {
				type: "button",
				variant: "link",
				size: "xs",
				onClick: state.refresh,
				children: msg.retry
			})]
		});
	}
	let text = "";
	if (state.loading) text = msg.slotLoading;
	else if (state.exhausted) text = msg.slotNoneAhead;
	else if (state.empty) text = state.layout === "week" ? msg.slotNoneThisWeek : msg.slotNoneThisMonth;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "slot-picker-status",
		className: base,
		children: [/* @__PURE__ */ jsx("span", {
			role: "status",
			children: text
		}), state.empty && !state.exhausted && !state.loading ? /* @__PURE__ */ jsx(SlotPickerNextAvailable, {}) : null]
	});
}
/** The preset: durations, clock and zone in a toolbar, then the calendar beside the day's slots, or the week's columns. */
function SlotPickerPreset({ className, zones, "aria-label": ariaLabel, ...options }) {
	const week = options.layout === "week";
	return /* @__PURE__ */ jsxs(SlotPickerRoot, {
		...options,
		"aria-label": ariaLabel,
		className,
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex flex-wrap items-center gap-2",
			children: [
				/* @__PURE__ */ jsx(SlotPickerDurations, {}),
				/* @__PURE__ */ jsx(SlotPickerHourCycle, {}),
				/* @__PURE__ */ jsx(SlotPickerZoneSelect, { zones }),
				week ? /* @__PURE__ */ jsx(SlotPickerNextAvailable, { className: "ms-auto" }) : null
			]
		}), week ? /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(SlotPickerWeek, {}), /* @__PURE__ */ jsx(SlotPickerStatus, {})] }) : /* @__PURE__ */ jsxs("div", {
			className: "grid gap-4 sm:grid-cols-[auto_minmax(9rem,1fr)]",
			children: [/* @__PURE__ */ jsxs("div", {
				className: "flex flex-col gap-1",
				children: [/* @__PURE__ */ jsx(SlotPickerCalendar, {}), /* @__PURE__ */ jsx(SlotPickerStatus, {})]
			}), /* @__PURE__ */ jsxs("div", {
				className: "flex max-h-80 min-h-0 flex-col gap-2",
				children: [/* @__PURE__ */ jsx(SlotPickerSlots, {}), /* @__PURE__ */ jsx(SlotPickerNextAvailable, {})]
			})]
		})]
	});
}
/** The slot picker: the preset, and its parts for building your own. */
const SlotPicker = /* @__PURE__ */ Object.assign(SlotPickerPreset, {
	Root: SlotPickerRoot,
	Provider: SlotPickerProvider,
	Durations: SlotPickerDurations,
	HourCycle: SlotPickerHourCycle,
	ZoneSelect: SlotPickerZoneSelect,
	Calendar: SlotPickerCalendar,
	Slots: SlotPickerSlots,
	Week: SlotPickerWeek,
	NextAvailable: SlotPickerNextAvailable,
	Status: SlotPickerStatus
});
//#endregion
export { SlotPicker, formatSlotDuration, useSlotPickerContext };
