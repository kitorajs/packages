"use client";
import { endOfMonth, formatIsoDate, monthNames, weekdayOf } from "../core/date.js";
import { EMPTY_RANGE } from "../core/range.js";
import { localeWeekIsoId, periodEnd, periodKeyRange, periodStart, toIsoMonth, toIsoQuarter } from "../core/period.js";
import { formatCalendarYear } from "../core/calendars.js";
import { useCalendar, useCalendarDayEvents } from "../react/use-calendar.js";
import { usePickersMessages } from "./messages.js";
import { CALENDAR_CAPTION_PLACE, CALENDAR_CELL_RADIUS } from "./parts.js";
import { Fragment, createContext, memo, useContext, useId, useMemo } from "react";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { interpolate } from "@kitora/i18n/core";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/calendar.tsx
/** The words for a block: the rule's own reason, else the catalog's message for its code (`min` / `max` name the bound). */
function dateBlockText(block, msg, bounds = {}) {
	if (block.reason !== void 0) return block.reason;
	const date = (iso) => iso === void 0 ? "" : formatIsoDate(iso, bounds.locale);
	switch (block.code) {
		case "before-min": return interpolate(msg.reasonBeforeMin, { date: date(bounds.min) });
		case "after-max": return interpolate(msg.reasonAfterMax, { date: date(bounds.max) });
		case "past": return msg.reasonPast;
		case "future": return msg.reasonFuture;
		case "rule":
		case "custom":
		case "data": return msg.reasonUnavailable;
	}
}
/** A block's words in a calendar's terms (its bounds and locale). */
function blockTextIn(state, block, msg) {
	return dateBlockText(block, msg, {
		min: state.min,
		max: state.max,
		locale: state.locale
	});
}
/** The id of a blocked day's (or period's) hidden reason. */
const reasonId = (idBase, key) => `${idBase}-reason-${key}`;
/** A day cell's box: the language's `cell` (Kitora's `h-8 w-8`). */
const CELL_SIZE = "h-[var(--dk-calendar-cell,calc(var(--spacing)*8))] w-[var(--dk-calendar-cell,calc(var(--spacing)*8))]";
/** A cell with a day data label under the number: 12px taller and 8px wider than the cell (Kitora's `h-11 w-10`). */
const LABELLED_CELL_SIZE = "h-[calc(var(--dk-calendar-cell,calc(var(--spacing)*8))+var(--spacing)*3)] w-[calc(var(--dk-calendar-cell,calc(var(--spacing)*8))+var(--spacing)*2)]";
/** A labelled day button, 4px inside its labelled cell each way (Kitora's `h-10 w-9`). */
const LABELLED_DAY_SIZE = "h-[calc(var(--dk-calendar-cell,calc(var(--spacing)*8))+var(--spacing)*2)] w-[calc(var(--dk-calendar-cell,calc(var(--spacing)*8))+var(--spacing))] gap-0.5";
/** Label colours per tone; a selected day's label takes the selection's foreground instead. */
const TONE_CLASS = {
	default: "text-foreground/80",
	positive: "text-emerald-700 dark:text-emerald-400",
	warning: "text-amber-700 dark:text-amber-400",
	negative: "text-red-700 dark:text-red-400",
	muted: "text-muted-foreground"
};
const CalendarContext = /* @__PURE__ */ createContext(null);
/** The visible month a part inside `Calendar.Months` draws, and its position. */
const MonthContext = /* @__PURE__ */ createContext(null);
/** The calendar state from the nearest `Calendar.Root`; throws outside one so a misplaced part fails loudly. */
function useCalendarContext() {
	const ctx = useContext(CalendarContext);
	if (!ctx) throw new Error("Calendar parts must sit inside <Calendar.Root>");
	return ctx;
}
/** The month this part draws: the enclosing `Calendar.Months` entry, else the first visible month. */
function useMonth() {
	const { state } = useCalendarContext();
	const m = useContext(MonthContext);
	const index = m?.index ?? 0;
	return {
		month: m?.month ?? state.month,
		index,
		last: m === null || index === state.months.length - 1
	};
}
/** Owns the calendar state and provides it to the parts. */
function CalendarRoot({ className, classNames = {}, renderDay, children, "aria-label": ariaLabel, ...options }) {
	const state = useCalendar(options);
	const idBase = useId();
	const dayEvents = useCalendarDayEvents(state);
	return /* @__PURE__ */ jsx(CalendarContext.Provider, {
		value: {
			state,
			classNames,
			renderDay,
			idBase,
			dayEvents
		},
		children: /* @__PURE__ */ jsx("div", {
			ref: state.rootRef,
			role: "group",
			"aria-label": ariaLabel,
			"data-slot": "calendar",
			"data-mode": state.mode,
			"data-view": state.view,
			className: cn("inline-flex w-fit flex-col gap-1.5 text-[13px] select-none", classNames.root, className),
			children
		})
	});
}
/** Repeats its children once per visible month (in the days view only). */
function CalendarMonths({ children, className }) {
	const { state, classNames } = useCalendarContext();
	if (state.view !== "days") return null;
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "calendar-months",
		className: cn("flex gap-4 max-sm:flex-col", classNames.months, className),
		children: state.months.map((month, index) => /* @__PURE__ */ jsx(MonthContext.Provider, {
			value: {
				month,
				index
			},
			children: /* @__PURE__ */ jsx("div", {
				"data-slot": "calendar-month",
				className: cn("flex flex-col gap-1", classNames.month),
				children
			})
		}, month))
	});
}
/** The caption row. */
function CalendarHeader({ children, className }) {
	const { classNames } = useCalendarContext();
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "calendar-header",
		className: cn("flex h-7 items-center justify-between gap-1", classNames.header, className),
		children
	});
}
/** Nav arrows are `@kitora/ui` ghost icon buttons, muted until hovered. */
const NAV_CLASS = "text-muted-foreground hover:text-foreground disabled:opacity-30";
/** Previous month. Inside `Months` it shows on the first month only (a spacer elsewhere). */
function CalendarPrevButton({ className, label, children }) {
	const { state, classNames } = useCalendarContext();
	const msg = usePickersMessages();
	const { index } = useMonth();
	if (index !== 0) return /* @__PURE__ */ jsx("span", { className: "size-7" });
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "icon-sm",
		"aria-label": label ?? msg.previousMonth,
		disabled: !state.canPrev,
		onClick: state.prev,
		"data-slot": "calendar-prev",
		className: cn(NAV_CLASS, classNames.nav, className),
		children: children ?? /* @__PURE__ */ jsx(ChevronLeft, {
			size: 14,
			className: "rtl:rotate-180"
		})
	});
}
/** Next month. Inside `Months` it shows on the last month only (a spacer elsewhere). */
function CalendarNextButton({ className, label, children }) {
	const { state, classNames } = useCalendarContext();
	const msg = usePickersMessages();
	const { last } = useMonth();
	if (!last) return /* @__PURE__ */ jsx("span", { className: "size-7" });
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "icon-sm",
		"aria-label": label ?? msg.nextMonth,
		disabled: !state.canNext,
		onClick: state.next,
		"data-slot": "calendar-next",
		className: cn(NAV_CLASS, classNames.nav, className),
		children: children ?? /* @__PURE__ */ jsx(ChevronRight, {
			size: 14,
			className: "rtl:rotate-180"
		})
	});
}
/** The month caption; a button that drills up to the month grid unless `drill={false}`. */
function CalendarCaption({ className, drill = true }) {
	const { state, classNames } = useCalendarContext();
	const { month } = useMonth();
	const msg = usePickersMessages();
	const text = state.formatter.monthYear(month, state.locale);
	if (!drill) return /* @__PURE__ */ jsx("span", {
		"data-slot": "calendar-caption",
		"aria-live": "polite",
		className: cn("px-2 font-medium", CALENDAR_CAPTION_PLACE, classNames.caption, className),
		children: text
	});
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"data-slot": "calendar-caption",
		className: cn("h-7 px-2 font-medium outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", CALENDAR_CELL_RADIUS, CALENDAR_CAPTION_PLACE, classNames.caption, className),
		onClick: () => state.setView("months"),
		"aria-label": interpolate(msg.chooseMonthCaption, { month: text }),
		"aria-live": "polite",
		children: text
	});
}
/** Seven day columns, or eight with the week-number column in front. */
const weekColumns = (state) => state.weekNumbering ? "grid-cols-8" : "grid-cols-7";
/** The weekday header row (with the week-number column's header in front when `weekNumbers` is on). */
function CalendarWeekdays({ className }) {
	const { state, classNames } = useCalendarContext();
	const msg = usePickersMessages();
	const headerClass = cn("flex h-6 items-center justify-center text-[11px] font-medium text-muted-foreground [text-transform:var(--dk-calendar-weekday-case,none)]", classNames.weekday);
	return /* @__PURE__ */ jsxs("div", {
		role: "row",
		"data-slot": "calendar-weekdays",
		className: cn("grid", weekColumns(state), classNames.weekdays, className),
		children: [state.weekNumbering ? /* @__PURE__ */ jsx("div", {
			role: "columnheader",
			"aria-label": msg.weekNumberColumn,
			"data-slot": "calendar-week-number-header",
			className: headerClass,
			children: msg.weekNumberShort
		}) : null, state.formatter.weekdays(state.locale, state.weekStart).map((h, i) => /* @__PURE__ */ jsx("div", {
			role: "columnheader",
			"aria-label": h.long,
			"data-weekend": state.weekend.includes(weekdayOf(dayOfColumn(state.weekStart, i))) || void 0,
			className: headerClass,
			children: h.short
		}, h.long))]
	});
}
/** A date whose weekday is column `i` of a week starting on `weekStart` (2023-01-01 was a Sunday). */
const dayOfColumn = (weekStart, i) => `2023-01-${String(1 + (weekStart + i) % 7).padStart(2, "0")}`;
/** Day data draws a label row under each number unless its source says it only marks days. */
const hasDayLabels = (state) => state.dayData.enabled && state.dayData.labels !== false;
/** `data-*` flags for a day's state (absent when false, so CSS can test presence). */
function dayData(d) {
	return {
		"data-selected": d.selected || void 0,
		"data-today": d.today || void 0,
		"data-disabled": d.disabled || void 0,
		"data-outside": !d.inMonth || void 0,
		"data-in-range": d.inRange || void 0,
		"data-range-start": d.rangeStart || void 0,
		"data-range-end": d.rangeEnd || void 0,
		"data-focused": d.focused || void 0,
		"data-compare": d.inCompare || void 0,
		"data-week-hovered": d.weekHovered || void 0,
		"data-draggable": d.draggable || void 0,
		"data-blocked": d.block?.code,
		"data-tone": d.datum?.tone,
		"data-weekend": d.weekend || void 0
	};
}
/** The day under a pointer, read from the point (a touch pointer stays captured by the cell it pressed, so enter events do not fire). */
function dayAtPoint(x, y) {
	const el = document.elementFromPoint(x, y);
	return (el instanceof Element ? el.closest("[data-iso]") : null)?.dataset.iso ?? null;
}
/** One day button, drawn from its props alone (see `DayButtonProps`). */
function DayButton({ d, dayLabel, dayNumber, reason, idBase, labelled, rangeMode, dragging, events, partClass, className, children, renderDay, attributes }) {
	const ends = d.rangeStart || d.rangeEnd || rangeMode && d.selected;
	const decoration = children ?? renderDay?.(d.iso);
	const label = d.datum?.label;
	return /* @__PURE__ */ jsx(IconName, {
		label: reason,
		children: /* @__PURE__ */ jsxs("button", {
			type: "button",
			"data-slot": "calendar-day",
			"data-iso": d.iso,
			...dayData(d),
			...attributes,
			tabIndex: d.focused ? 0 : -1,
			"aria-disabled": d.disabled || void 0,
			"aria-current": d.today ? "date" : void 0,
			"aria-label": label ? `${dayLabel}, ${label}` : dayLabel,
			"aria-describedby": reason ? reasonId(idBase, d.iso) : void 0,
			onClick: () => events.click(d.iso),
			onFocus: () => events.focus(d.iso),
			onPointerEnter: () => events.hover(d.iso),
			onPointerDown: d.draggable ? (e) => {
				if (e.button === 0) events.beginDrag(d.iso);
			} : void 0,
			className: cn("relative flex flex-col items-center justify-center rounded-[var(--dk-calendar-day-radius,calc(var(--radius)*0.75))] tabular-nums outline-none transition-colors", labelled ? LABELLED_DAY_SIZE : "size-[var(--dk-calendar-day,calc(var(--spacing)*7))]", d.draggable && "cursor-grab touch-none select-none", dragging && "cursor-grabbing", "hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", !d.inMonth && "text-muted-foreground", d.inRange && !ends && "bg-[color:var(--dk-calendar-range-day,transparent)]", d.weekHovered && !d.selected && !d.inRange && "bg-muted", d.today && "after:pointer-events-none after:absolute after:bottom-0.5 after:size-1 after:rounded-full after:bg-current after:[display:var(--dk-calendar-today-dot,none)]", d.today && !d.selected && "font-[weight:var(--dk-calendar-today-weight,600)] text-[color:var(--dk-calendar-today-fg,var(--primary))] shadow-[shadow:var(--dk-calendar-today-ring,0_0_#0000)]", (d.selected || ends) && "bg-[color:var(--dk-calendar-selected,var(--primary))] font-medium text-[color:var(--dk-calendar-selected-fg,var(--primary-foreground))] hover:bg-[color:color-mix(in_oklab,var(--dk-calendar-selected,var(--primary))_90%,transparent)]", d.disabled && "cursor-not-allowed text-muted-foreground/40 line-through hover:bg-transparent", partClass, className),
			children: [
				/* @__PURE__ */ jsx("span", {
					className: "leading-none",
					children: dayNumber
				}),
				labelled ? d.loading ? /* @__PURE__ */ jsx("span", {
					"data-slot": "calendar-day-label",
					"aria-hidden": "true",
					className: "h-2 w-5 animate-pulse rounded-sm bg-muted-foreground/20 motion-reduce:animate-none"
				}) : /* @__PURE__ */ jsx("span", {
					"data-slot": "calendar-day-label",
					"aria-hidden": "true",
					className: cn("h-2.5 text-[9px] leading-none font-medium", d.selected || ends ? "text-[color:var(--dk-calendar-selected-fg,var(--primary-foreground))]" : d.disabled ? "text-muted-foreground" : TONE_CLASS[d.datum?.tone ?? "default"]),
					children: label ?? ""
				}) : null,
				decoration ? /* @__PURE__ */ jsx("span", {
					className: "absolute bottom-0.5 flex h-1 items-center gap-0.5",
					children: decoration
				}) : null
			]
		})
	});
}
/** The texts and calendar-wide flags of a day button, read from the calendar's context. */
function dayButtonInputs(ctx, msg, d) {
	const { state } = ctx;
	return {
		dayLabel: state.formatter.dayLabel(d.iso, state.locale),
		dayNumber: state.formatter.dayNumber(d.day, state.locale),
		reason: d.block ? blockTextIn(state, d.block, msg) : void 0,
		idBase: ctx.idBase,
		labelled: hasDayLabels(state),
		rangeMode: state.mode === "range",
		dragging: state.dragging !== null,
		events: ctx.dayEvents,
		partClass: ctx.classNames.day,
		renderDay: ctx.renderDay
	};
}
/** One day button: selection, focus and hover wiring included. */
function CalendarDay({ day: d, className, children, attributes }) {
	const ctx = useCalendarContext();
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx(DayButton, {
		d,
		...dayButtonInputs(ctx, msg, d),
		className,
		attributes,
		children
	});
}
/** One grid cell: the range band, the weekend tint and the compare bar behind the day, and its hidden reason. */
function DayCell({ d, cellSize, cellClass, reason, idBase, children }) {
	return /* @__PURE__ */ jsxs("div", {
		role: "gridcell",
		"aria-selected": d.selected || d.inRange,
		"data-slot": "calendar-cell",
		...dayData(d),
		className: cn("relative flex items-center justify-center", cellSize, d.weekend && !d.inRange && "bg-muted/50", d.inRange && "bg-[color:var(--dk-calendar-band,color-mix(in_oklab,var(--primary)_10%,transparent))] dark:bg-[color:var(--dk-calendar-band,color-mix(in_oklab,var(--primary)_20%,transparent))]", d.inRange && d.rangeStart && "rounded-s-[var(--dk-calendar-band-radius,calc(var(--radius)*0.75))]", d.inRange && d.rangeEnd && "rounded-e-[var(--dk-calendar-band-radius,calc(var(--radius)*0.75))]", d.inCompare && "after:pointer-events-none after:absolute after:inset-x-1.5 after:bottom-0 after:h-0.5 after:rounded-full after:bg-muted-foreground/60", cellClass),
		children: [children, reason !== void 0 ? /* @__PURE__ */ jsx("span", {
			id: reasonId(idBase, d.iso),
			className: "sr-only",
			children: reason
		}) : null]
	});
}
/** Two day states draw the same: every flag equal, the same block (by code and reason; `blockOf` builds a fresh one per call) and the same datum. */
function sameDayState(a, b) {
	return a.iso === b.iso && a.day === b.day && a.inMonth === b.inMonth && a.hidden === b.hidden && a.selected === b.selected && a.disabled === b.disabled && a.today === b.today && a.focused === b.focused && a.inRange === b.inRange && a.rangeStart === b.rangeStart && a.rangeEnd === b.rangeEnd && a.inCompare === b.inCompare && a.weekHovered === b.weekHovered && a.draggable === b.draggable && a.block?.code === b.block?.code && a.block?.reason === b.block?.reason && a.datum === b.datum && a.loading === b.loading && a.weekend === b.weekend;
}
/** The grid's default cell (no `children` render prop): the cell and its day button, re-rendered only when what they draw changes. */
const DefaultDayCell = /* @__PURE__ */ memo(function DefaultDayCell({ cellSize, cellClass, ...button }) {
	return /* @__PURE__ */ jsx(DayCell, {
		d: button.d,
		cellSize,
		cellClass,
		reason: button.reason,
		idBase: button.idBase,
		children: /* @__PURE__ */ jsx(DayButton, { ...button })
	});
}, sameDefaultDayCell);
/** The default cell's props compare equal: the day's state by value, everything else by identity (the handlers are stable). */
function sameDefaultDayCell(a, b) {
	return sameDayState(a.d, b.d) && a.dayLabel === b.dayLabel && a.dayNumber === b.dayNumber && a.reason === b.reason && a.idBase === b.idBase && a.labelled === b.labelled && a.rangeMode === b.rangeMode && a.dragging === b.dragging && a.events === b.events && a.partClass === b.partClass && a.renderDay === b.renderDay && a.cellSize === b.cellSize && a.cellClass === b.cellClass;
}
/** The day grid of one month (the enclosing `Months` entry, else the first visible month). */
function CalendarGrid({ className, weekdays = true, children }) {
	const ctx = useCalendarContext();
	const { state, classNames, idBase } = ctx;
	const msg = usePickersMessages();
	const { month } = useMonth();
	const loading = state.dayData.enabled && state.dayData.isLoading(month);
	const cellSize = hasDayLabels(state) ? LABELLED_CELL_SIZE : CELL_SIZE;
	return /* @__PURE__ */ jsxs("div", {
		role: "grid",
		tabIndex: -1,
		"data-slot": "calendar-grid",
		"aria-label": state.formatter.monthYear(month, state.locale),
		"aria-busy": loading || void 0,
		"data-loading": loading || void 0,
		onKeyDown: state.onGridKeyDown,
		onPointerLeave: () => state.setHover(null),
		onPointerMove: state.dragging ? (e) => {
			const iso = dayAtPoint(e.clientX, e.clientY);
			if (iso) state.dragTo(iso);
		} : void 0,
		className: cn(classNames.grid, className),
		children: [weekdays ? /* @__PURE__ */ jsx(CalendarWeekdays, {}) : null, state.weeks(month).map((row) => /* @__PURE__ */ jsxs("div", {
			role: "row",
			"data-slot": "calendar-week",
			className: cn("grid", weekColumns(state), classNames.week),
			children: [row[0] ? /* @__PURE__ */ jsx(WeekNumberCell, {
				rowStart: row[0].iso,
				className: cn(cellSize, classNames.cell)
			}) : null, row.map((cell) => {
				const d = state.dayState(cell);
				if (d.hidden) return /* @__PURE__ */ jsx("div", {
					role: "gridcell",
					className: cn(cellSize, classNames.cell)
				}, cell.iso);
				const inputs = dayButtonInputs(ctx, msg, d);
				if (children) return /* @__PURE__ */ jsx(DayCell, {
					d,
					cellSize,
					cellClass: classNames.cell,
					reason: inputs.reason,
					idBase,
					children: children(d)
				}, cell.iso);
				return /* @__PURE__ */ jsx(DefaultDayCell, {
					d,
					cellSize,
					cellClass: classNames.cell,
					...inputs
				}, cell.iso);
			})]
		}, row[0]?.iso))]
	});
}
/** A week row's number in front of its days (`weekNumbers`): a row header named "Week 46". */
function WeekNumberCell({ rowStart, className }) {
	const { state, classNames } = useCalendarContext();
	const msg = usePickersMessages();
	const n = state.weekNumber(rowStart);
	if (n === null) return null;
	const text = state.formatter.dayNumber(n, state.locale);
	return /* @__PURE__ */ jsx("div", {
		role: "rowheader",
		"data-slot": "calendar-week-number",
		"aria-label": interpolate(msg.weekNumberLabel, { week: text }),
		className: cn("flex items-center justify-center text-[11px] text-muted-foreground tabular-nums", className, classNames.weekNumber),
		children: text
	});
}
/** The `data-slot` of each period grid (the month and year ones keep their pre-`DatePicker` names). */
const PERIOD_GRID_SLOT = {
	months: "month-grid",
	quarters: "quarter-grid",
	years: "year-grid"
};
const PERIOD_GRID_COLUMNS_CLASS = {
	months: "grid-cols-3",
	quarters: "grid-cols-4",
	years: "grid-cols-3"
};
/**
* One period grid of the calendar: twelve months, four quarters or a page of
* twelve years, drawn from `useCalendar`'s period view. It is the drill-up grid
* of the day calendar and the selecting grid of the month, quarter and year
* modes; `MonthGrid` and `YearGrid` are this part with a root of their own.
*/
function PeriodView({ view, className, drill = true, onCaptionClick }) {
	const { state, classNames, idBase } = useCalendarContext();
	const msg = usePickersMessages();
	const shortNames = useMemo(() => monthNames(state.locale, "short"), [state.locale]);
	const longNames = useMemo(() => monthNames(state.locale, "long"), [state.locale]);
	const fmt = useMemo(() => new Intl.NumberFormat(state.locale, { useGrouping: false }), [state.locale]);
	if (state.view !== view) return null;
	const cells = state.periods(view);
	const year = Number(state.focused.slice(0, 4));
	const isYears = view === "years";
	const named = state.calendar.id !== "gregory";
	const yearName = (iso) => formatCalendarYear(iso, state.locale);
	const firstYear = Number(cells[0]?.key.slice(0, 4) ?? year);
	const first = cells[0]?.start ?? state.focused;
	const last = cells.at(-1)?.start ?? state.focused;
	const yearText = named ? yearName(state.focused) : String(year);
	const caption = isYears ? named ? `${yearName(first)} – ${yearName(last)}` : `${fmt.format(firstYear)} – ${fmt.format(firstYear + cells.length - 1)}` : yearText;
	const captionAction = isYears ? null : onCaptionClick ?? (drill ? () => state.setView("years") : null);
	const selecting = view === state.baseView;
	const cellText = (cell) => {
		if (named && view === "months") return {
			text: formatIsoDate(cell.start, state.locale, { month: "short" }),
			label: formatIsoDate(cell.start, state.locale, {
				month: "long",
				year: "numeric"
			})
		};
		if (named && view === "years") return {
			text: yearName(cell.start),
			label: void 0
		};
		if (view === "months") {
			const m = Number(cell.key.slice(5, 7)) - 1;
			return {
				text: shortNames[m] ?? cell.key,
				label: `${longNames[m] ?? cell.key} ${year}`
			};
		}
		if (view === "quarters") {
			const quarter = cell.key.slice(-1);
			return {
				text: interpolate(msg.quarterShort, { quarter }),
				label: interpolate(msg.quarterLong, {
					quarter,
					year
				})
			};
		}
		return {
			text: fmt.format(Number(cell.key)),
			label: void 0
		};
	};
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex w-[232px] flex-col gap-1.5 text-[13px]", classNames.periodGrid, className),
		"data-slot": PERIOD_GRID_SLOT[view],
		children: [/* @__PURE__ */ jsxs("div", {
			className: "flex h-7 items-center justify-between gap-1",
			children: [
				/* @__PURE__ */ jsx(NavButton, {
					label: isYears ? msg.previousYears : msg.previousYear,
					onClick: () => state.pagePeriods(view, -1),
					children: /* @__PURE__ */ jsx(ChevronLeft, {
						size: 14,
						className: "rtl:rotate-180"
					})
				}),
				captionAction ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: captionAction,
					"aria-label": interpolate(msg.chooseYearCaption, { year: yearText }),
					className: cn("h-7 px-2 font-medium tabular-nums outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", CALENDAR_CELL_RADIUS, CALENDAR_CAPTION_PLACE),
					children: caption
				}) : /* @__PURE__ */ jsx("span", {
					className: cn("font-medium tabular-nums", CALENDAR_CAPTION_PLACE),
					"aria-live": "polite",
					children: caption
				}),
				/* @__PURE__ */ jsx(NavButton, {
					label: isYears ? msg.nextYears : msg.nextYear,
					onClick: () => state.pagePeriods(view, 1),
					children: /* @__PURE__ */ jsx(ChevronRight, {
						size: 14,
						className: "rtl:rotate-180"
					})
				})
			]
		}), /* @__PURE__ */ jsx("div", {
			role: "group",
			"aria-label": isYears ? msg.years : yearText,
			className: cn("grid gap-1", PERIOD_GRID_COLUMNS_CLASS[view]),
			onKeyDown: state.onPeriodKeyDown,
			onPointerLeave: () => state.setHover(null),
			children: cells.map((cell) => {
				const { text, label } = cellText(cell);
				const reason = cell.block ? blockTextIn(state, cell.block, msg) : void 0;
				return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(IconName, {
					label: reason,
					children: /* @__PURE__ */ jsx("button", {
						type: "button",
						"data-period": cell.key,
						"data-selected": cell.selected || void 0,
						"data-disabled": cell.disabled || void 0,
						"data-in-range": cell.inRange || void 0,
						"data-range-start": cell.rangeStart || void 0,
						"data-range-end": cell.rangeEnd || void 0,
						"data-current": cell.current || void 0,
						"data-focused": cell.focused || void 0,
						"data-compare": cell.inCompare || void 0,
						tabIndex: cell.focused ? 0 : -1,
						"aria-pressed": cell.selected || cell.inRange,
						"aria-disabled": cell.disabled || void 0,
						"aria-label": label,
						"aria-describedby": reason ? reasonId(idBase, cell.key) : void 0,
						"data-blocked": cell.block?.code,
						onFocus: () => state.focusPeriod(cell),
						onClick: () => state.pickPeriod(view, cell),
						onPointerEnter: selecting ? () => state.setHover(cell.start) : void 0,
						className: cn("h-[var(--dk-calendar-cell,calc(var(--spacing)*8))] tabular-nums outline-none transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", CALENDAR_CELL_RADIUS, cell.current && cn("relative after:inset-x-0 after:mx-auto", "after:pointer-events-none after:absolute after:bottom-0.5 after:size-1 after:rounded-full after:bg-current after:[display:var(--dk-calendar-today-dot,none)]"), cell.current && !cell.selected && "font-[weight:var(--dk-calendar-today-weight,600)] text-[color:var(--dk-calendar-today-fg,var(--primary))] shadow-[shadow:var(--dk-calendar-today-ring,0_0_#0000)]", cell.inRange && !cell.selected && "bg-[color:var(--dk-calendar-tint,color-mix(in_oklab,var(--primary)_10%,transparent))] dark:bg-[color:var(--dk-calendar-tint,color-mix(in_oklab,var(--primary)_20%,transparent))]", cell.selected && "bg-[color:var(--dk-calendar-selected,var(--primary))] font-medium text-[color:var(--dk-calendar-selected-fg,var(--primary-foreground))] hover:bg-[color:color-mix(in_oklab,var(--dk-calendar-selected,var(--primary))_90%,transparent)]", cell.disabled && "cursor-not-allowed text-muted-foreground/40 hover:bg-transparent", cell.inCompare && "underline decoration-muted-foreground/60 decoration-2 underline-offset-4", classNames.period),
						children: text
					})
				}), reason ? /* @__PURE__ */ jsx("span", {
					id: reasonId(idBase, cell.key),
					className: "sr-only",
					children: reason
				}) : null] }, cell.key);
			})
		})]
	});
}
/** The month grid: the caption's drill-up from days, and the selecting grid of the month modes. */
function CalendarMonthView(props) {
	return /* @__PURE__ */ jsx(PeriodView, {
		view: "months",
		...props
	});
}
/** The quarter grid: the selecting grid of the quarter modes. */
function CalendarQuarterView(props) {
	return /* @__PURE__ */ jsx(PeriodView, {
		view: "quarters",
		...props
	});
}
/** The page of twelve years the month and quarter grids drill up to; the selecting grid of the year modes. */
function CalendarYearView({ className }) {
	return /* @__PURE__ */ jsx(PeriodView, {
		view: "years",
		className
	});
}
/** Short day text for the reason line ("Dec 25"). */
const SHORT_DAY = {
	month: "short",
	day: "numeric"
};
/**
* The reason line under the grid (see the file header): the focused or hovered
* blocked day (or period) and why, a failed day data load with Retry, and a
* polite live region that speaks a refused pick. The visible line shows only
* when something beyond `min` / `max` can block a day or day data is loading;
* the live region is always there, so a refusal is spoken in every calendar.
*/
function CalendarReason({ className }) {
	const { state, classNames } = useCalendarContext();
	const msg = usePickersMessages();
	const refusal = state.refusal;
	const refusedText = refusal ? interpolate(msg.pickRefused, {
		date: refusal.view === "days" ? state.formatter.dayLabel(refusal.iso, state.locale) : refusalPeriodLabel(state, refusal.iso, refusal.view, msg),
		reason: blockTextIn(state, refusal.block, msg)
	}) : "";
	const spoken = refusal && refusal.count % 2 === 0 ? `${refusedText}\u00a0` : refusedText;
	let notice = "";
	if (state.view === "days") {
		const day = state.pointerDay ?? state.focused;
		const block = state.blockOf(day);
		if (block) notice = `${formatIsoDate(day, state.locale, SHORT_DAY)} · ${blockTextIn(state, block, msg)}`;
	} else {
		const cell = state.periods(state.view).find((c) => c.focused);
		if (cell?.block) notice = blockTextIn(state, cell.block, msg);
	}
	const visible = state.hasRules || state.dayData.enabled;
	const live = /* @__PURE__ */ jsx("span", {
		role: "status",
		className: "sr-only",
		children: spoken
	});
	if (!visible) return live;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "calendar-reason",
		className: cn("flex min-h-4 max-w-[232px] items-center gap-1.5 px-1 text-[11px] leading-4 text-muted-foreground", classNames.reason, className),
		children: [state.dayData.error ? /* @__PURE__ */ jsxs("span", {
			role: "alert",
			className: "flex items-center gap-1.5 text-destructive",
			children: [msg.dayDataError, /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: state.dayData.retry,
				className: "rounded-sm font-medium underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring",
				children: msg.retry
			})]
		}) : /* @__PURE__ */ jsx(TruncatedText, {
			"aria-hidden": "true",
			focusable: false,
			children: notice || (state.dayData.loading ? msg.dayDataLoading : "")
		}), live]
	});
}
/** A refused period cell's name ("March 2026", "Q2 2026", "2026"). */
function refusalPeriodLabel(state, start, view, msg) {
	if (view === "years") return state.calendar.id === "gregory" ? start.slice(0, 4) : formatCalendarYear(start, state.locale);
	if (view === "quarters") return interpolate(msg.quarterLong, {
		quarter: Math.floor((Number(start.slice(5, 7)) - 1) / QUARTER_MONTHS) + 1,
		year: start.slice(0, 4)
	});
	return state.formatter.monthYear(start, state.locale);
}
const QUARTER_MONTHS = 3;
/** The ready-made calendar, composed only from the public parts (see file header). It opens on the view its mode selects in. */
function CalendarPreset(props) {
	return /* @__PURE__ */ jsxs(CalendarRoot, {
		...props,
		children: [
			/* @__PURE__ */ jsxs(CalendarMonths, { children: [/* @__PURE__ */ jsxs(CalendarHeader, { children: [
				/* @__PURE__ */ jsx(CalendarPrevButton, {}),
				/* @__PURE__ */ jsx(CalendarCaption, {}),
				/* @__PURE__ */ jsx(CalendarNextButton, {})
			] }), /* @__PURE__ */ jsx(CalendarGrid, {})] }),
			/* @__PURE__ */ jsx(CalendarMonthView, {}),
			/* @__PURE__ */ jsx(CalendarQuarterView, {}),
			/* @__PURE__ */ jsx(CalendarYearView, {}),
			/* @__PURE__ */ jsx(CalendarReason, {})
		]
	});
}
/** A calendar in every mode (days, weeks, months, quarters, years; one, several or a range), plus its parts for composing your own. */
const Calendar = /* @__PURE__ */ Object.assign(CalendarPreset, {
	Root: CalendarRoot,
	Months: CalendarMonths,
	Header: CalendarHeader,
	PrevButton: CalendarPrevButton,
	NextButton: CalendarNextButton,
	Caption: CalendarCaption,
	Weekdays: CalendarWeekdays,
	Grid: CalendarGrid,
	Day: CalendarDay,
	MonthView: CalendarMonthView,
	QuarterView: CalendarQuarterView,
	YearView: CalendarYearView,
	Reason: CalendarReason
});
function NavButton({ label, onClick, children }) {
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "icon-sm",
		"aria-label": label,
		onClick,
		className: NAV_CLASS,
		children
	});
}
const asMonthRange = (ym) => ym ? periodKeyRange(ym, "month") ?? EMPTY_RANGE : EMPTY_RANGE;
const asYearRange = (year) => year === null ? EMPTY_RANGE : periodKeyRange(String(year).padStart(4, "0"), "year") ?? EMPTY_RANGE;
/** Twelve months of one year in a 3×4 grid, with year paging: `Calendar` in month mode showing only its month grid. */
function MonthGrid({ value, defaultValue = null, onChange, locale, min, max, onYearClick, autoFocus, today, className }) {
	return /* @__PURE__ */ jsx(CalendarRoot, {
		mode: "month",
		value: value === void 0 ? void 0 : asMonthRange(value),
		defaultValue: asMonthRange(defaultValue),
		onChange: (r) => r.start && onChange?.(toIsoMonth(r.start)),
		locale,
		min: min ? `${min.slice(0, 7)}-01` : void 0,
		max: max ? endOfMonth(`${max.slice(0, 7)}-01`) : void 0,
		today,
		autoFocus,
		children: /* @__PURE__ */ jsx(CalendarMonthView, {
			drill: false,
			onCaptionClick: onYearClick,
			className
		})
	});
}
/** A page of twelve years in a 3×4 grid: `Calendar` in year mode showing only its year grid. */
function YearGrid({ value, defaultValue = null, onChange, min, max, locale, autoFocus, today, className }) {
	return /* @__PURE__ */ jsx(CalendarRoot, {
		mode: "year",
		value: value === void 0 ? void 0 : asYearRange(value),
		defaultValue: asYearRange(defaultValue),
		onChange: (r) => r.start && onChange?.(Number(r.start.slice(0, 4))),
		locale,
		min: min === void 0 ? void 0 : asYearRange(min).start ?? void 0,
		max: max === void 0 ? void 0 : asYearRange(max).end ?? void 0,
		today,
		autoFocus,
		children: /* @__PURE__ */ jsx(CalendarYearView, { className })
	});
}
/**
* A month of weeks with week numbers: `Calendar` in week mode. A click (or Enter) on any day picks its whole week, and
* hovering a day bands its row; the caption drills up to months and years as in the day calendar.
*/
function WeekGrid({ value, defaultValue = null, onChange, locale, weekStartsOn, weekNumbers = true, weekNumbering = "iso", min, max, today, autoFocus, "aria-label": ariaLabel, className }) {
	return /* @__PURE__ */ jsx(CalendarPreset, {
		mode: "week",
		value: value === void 0 ? void 0 : value ?? EMPTY_RANGE,
		defaultValue: defaultValue ?? EMPTY_RANGE,
		onChange: (r) => r.start && r.end && onChange?.(r, { isoWeek: localeWeekIsoId(r.start) }),
		locale,
		weekStartsOn,
		weekNumbers: weekNumbers ? weekNumbering : false,
		min,
		max,
		today,
		autoFocus,
		"aria-label": ariaLabel,
		className
	});
}
const asQuarterRange = (q) => q ? periodKeyRange(q, "quarter") ?? EMPTY_RANGE : EMPTY_RANGE;
/** The four quarters of one year in one row, with year paging: `Calendar` in quarter mode showing only its quarter grid. */
function QuarterGrid({ value, defaultValue = null, onChange, locale, min, max, onYearClick, autoFocus, today, className }) {
	return /* @__PURE__ */ jsx(CalendarRoot, {
		mode: "quarter",
		value: value === void 0 ? void 0 : asQuarterRange(value),
		defaultValue: asQuarterRange(defaultValue),
		onChange: (r) => r.start && onChange?.(toIsoQuarter(r.start)),
		locale,
		min: min ? periodStart(min, "quarter") : void 0,
		max: max ? periodEnd(max, "quarter") : void 0,
		today,
		autoFocus,
		children: /* @__PURE__ */ jsx(CalendarQuarterView, {
			drill: false,
			onCaptionClick: onYearClick,
			className
		})
	});
}
//#endregion
export { Calendar, MonthGrid, QuarterGrid, WeekGrid, YearGrid, dateBlockText, useCalendarContext };
