"use client";
import { addDays, addYears, clampIso, localeMinimalDays, localeWeekStart, localeWeekendDays, startOfWeek, todayIso, weekdayOf } from "../core/date.js";
import { inRange, moveRangeEnd, rangeCrossesDisabled } from "../core/range.js";
import { addPeriods, periodEnd, periodKey, periodRangeClick, periodRangeOf, periodStart, previewPeriodRange, weekNumberOf } from "../core/period.js";
import { calendarLocale, calendarMonthGrid, calendarMonthsFrom, calendarSystem, calendarYearPage, gregorianMonthsCovering, resolveCalendarId } from "../core/calendars.js";
import { compileDateRules, hasDateRules, periodBlocked } from "../core/rules.js";
import { intlCalendarFormatter } from "../core/adapters.js";
import { isRtl } from "../dom/rtl.js";
import { focusIn } from "../dom/focus.js";
import { useDayData } from "./use-day-data.js";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useCurrentTime, useDefaultLocale, useDefaultTimeZone, useStableCallback } from "@kitora/primitives/react";
//#region src/react/use-calendar.ts
/** The modes that select whole periods: one week, month, quarter or year, or a range of them. */
const PERIOD_CALENDAR_MODES = [
	"week",
	"week-range",
	"month",
	"month-range",
	"quarter",
	"quarter-range",
	"year",
	"year-range"
];
/** What one cell stands for in each mode. */
function calendarModeUnit(mode) {
	if (mode === "single" || mode === "multiple" || mode === "range") return "day";
	const unit = mode.replace("-range", "");
	return unit === "week" || unit === "month" || unit === "quarter" ? unit : "year";
}
/** True for the modes whose clicks build a range (`range` and every `-range` mode). */
const isRangeCalendarMode = (mode) => mode === "range" || mode.endsWith("-range");
/** The view a mode opens on: days for day and week modes, else its period grid. */
function calendarBaseView(mode) {
	const unit = calendarModeUnit(mode);
	if (unit === "month") return "months";
	if (unit === "quarter") return "quarters";
	return unit === "year" ? "years" : "days";
}
/** The unit each period grid's cells stand for. */
const PERIOD_VIEW_UNIT = {
	months: "month",
	quarters: "quarter",
	years: "year"
};
/** Cells per row of each period grid (quarters sit in one row). */
const PERIOD_VIEW_COLUMNS = {
	months: 3,
	quarters: 4,
	years: 3
};
/** Years on one page of the years grid. */
const YEARS_PER_PAGE = 12;
const MONTHS_PER_YEAR = 12;
const QUARTERS_PER_YEAR = 4;
const MONTHS_PER_QUARTER = 3;
const DAYS_IN_WEEK = 7;
const isDateList = (v) => Array.isArray(v);
const isRange = (v) => v !== null && typeof v === "object" && !isDateList(v);
/** A calendar value as one day (null for any other shape). */
const asSingle = (v) => typeof v === "string" ? v : null;
/** A calendar value as a list of days (empty for any other shape). */
const asMultiple = (v) => isDateList(v) ? v : [];
/** A calendar value as a day range (empty for any other shape). */
const asRange = (v) => isRange(v) ? v : {
	start: null,
	end: null
};
const isPeriodOptions = (o) => o.mode !== void 0 && o.mode !== "single" && o.mode !== "multiple" && o.mode !== "range";
/** How long a popover takes to position and run its own initial focus before `autoFocus` takes over. */
const AUTOFOCUS_SETTLE_MS = 120;
/** How long after a drag ends a click on the cell it started from is the drag's own (a touch drag clicks its first cell), not a pick. */
const DRAG_CLICK_WINDOW_MS = 400;
/** The arrow keys Shift turns into "move this end". */
const ARROW_KEYS = /* @__PURE__ */ new Set([
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown"
]);
/** `focused`'s day of the month in the calendar month starting on `monthStart`, clamped to that month's length. */
function sameDayIn(system, monthStart, focused) {
	const candidate = addDays(monthStart, system.day(focused) - 1);
	const last = system.monthEnd(monthStart);
	return candidate > last ? last : candidate;
}
/** `focused`'s month and day in the calendar year holding `yearDay` (29 Feb falls back to 28 Feb). */
const sameDateInYear = (system, yearDay, focused) => system.addYears(focused, system.yearNumber(yearDay) - system.yearNumber(focused));
/** The first date a calendar value holds (a single date, a range's start, the first of a list), or null when it holds none. */
function firstPick(v) {
	if (isRange(v)) return v.start;
	if (isDateList(v)) return v[0] ?? null;
	return v;
}
/** The first day of every cell on the period page around `focused` (the calendar's months or years when it is not Gregorian). */
function periodPageStarts(view, focused, system) {
	if (!system.gregorianMonths && view !== "quarters") return view === "years" ? calendarYearPage(system, focused, 12) : [...system.monthsOfYear(focused)];
	const year = Number(focused.slice(0, 4));
	const y4 = (y) => String(y).padStart(4, "0");
	if (view === "years") {
		const first = Math.floor(year / 12) * 12;
		return Array.from({ length: 12 }, (_, i) => `${y4(first + i)}-01-01`);
	}
	const step = view === "quarters" ? MONTHS_PER_QUARTER : 1;
	const count = view === "quarters" ? QUARTERS_PER_YEAR : MONTHS_PER_YEAR;
	return Array.from({ length: count }, (_, i) => `${y4(year)}-${String(i * step + 1).padStart(2, "0")}-01`);
}
/** The headless calendar (see file header). */
function useCalendar(options) {
	const { locale: localeOption, numberOfMonths = 1, min, max, isDateDisabled, rules, disablePast, disableFuture, autoFocus, showOutsideDays = true, pageBehavior = "single", fixedWeeks = true, formatter = intlCalendarFormatter } = options;
	const outsideDays = options.outsideDays ?? (showOutsideDays ? "selectable" : "hidden");
	const mode = options.mode ?? "single";
	const unit = calendarModeUnit(mode);
	const rangeMode = isRangeCalendarMode(mode);
	/** Modes whose value is a day range: `range` and every period mode. */
	const holdsRange = unit !== "day" || mode === "range";
	const baseView = calendarBaseView(mode);
	const locale = useDefaultLocale(localeOption);
	const nowMs = useCurrentTime();
	const hostZone = useDefaultTimeZone();
	const today = options.today ?? todayIso(hostZone, new Date(nowMs));
	const weekStart = options.weekStartsOn ?? localeWeekStart(locale);
	const calendarId = unit === "day" || unit === "week" ? resolveCalendarId(options.calendar, locale) : "gregory";
	const system = calendarSystem(calendarId);
	const labelLocale = calendarLocale(locale, calendarId);
	const weekNumbering = options.weekNumbers === true ? "iso" : options.weekNumbers || null;
	const weekend = localeWeekendDays(locale);
	const minimalDays = localeMinimalDays(locale);
	/** A period cell's key: the Gregorian period string, or the calendar's own month or year key. */
	const periodKeyOf = (pview, iso) => {
		if (system.gregorianMonths || pview === "quarters") return periodKey(iso, PERIOD_VIEW_UNIT[pview]);
		return pview === "years" ? system.yearKey(iso) : system.monthKey(iso);
	};
	const [own, setOwn] = useState(() => options.defaultValue ?? (holdsRange ? {
		start: null,
		end: null
	} : mode === "multiple" ? [] : null));
	const controlled = options.value !== void 0;
	const value = options.value !== void 0 ? options.value : own;
	const startAt = (from) => from === null ? null : clampIso(from, min, max);
	const [ownMonth, setOwnMonth] = useState(() => options.defaultMonth ?? startAt(firstPick(value)));
	const todayStart = clampIso(today, min, max);
	const month = system.monthStart(options.month ?? ownMonth ?? todayStart);
	const [heldFocus, setFocused] = useState(() => startAt(firstPick(value)));
	const focused = heldFocus ?? todayStart;
	const [hover, setHover] = useState(null);
	const [pointerDay, setPointerDay] = useState(null);
	const [refusal, setRefusal] = useState(null);
	const [drag, setDrag] = useState(null);
	/** Where and when the last moved drag ended (see `DRAG_CLICK_WINDOW_MS`). */
	const lastDrag = useRef(null);
	const moveEnds = options.moveEnds ?? true;
	const [view, setViewState] = useState(baseView);
	const rootRef = useRef(null);
	const pendingFocus = useRef(autoFocus ?? false);
	const setMonth = (next) => {
		const m = system.monthStart(next);
		if (!options.month) setOwnMonth(m);
		options.onMonthChange?.(m);
	};
	const shownCalendar = useRef(calendarId);
	/** The focused day and the month setter as of the last render, read when the calendar switches. */
	const latest = useRef({
		focused,
		setMonth
	});
	useLayoutEffect(() => {
		latest.current = {
			focused,
			setMonth
		};
	});
	useEffect(() => {
		if (shownCalendar.current === calendarId) return;
		shownCalendar.current = calendarId;
		latest.current.setMonth(latest.current.focused);
	}, [calendarId]);
	const visibleMonths = calendarMonthsFrom(system, month, numberOfMonths);
	const ownDayData = useDayData({
		load: options.dayDataSource ? void 0 : options.dayData,
		months: gregorianMonthsCovering(system, visibleMonths),
		key: options.dayDataKey
	});
	const dayData = options.dayDataSource ?? ownDayData;
	const attachDayData = options.dayDataSource?.attach;
	useEffect(() => attachDayData?.(), [attachDayData]);
	const ruleSet = {
		min,
		max,
		disablePast,
		disableFuture,
		today,
		rules,
		isDateDisabled,
		dayData: dayData.enabled ? dayData.get : void 0
	};
	const blockOf = compileDateRules(ruleSet);
	const isDisabled = (iso) => blockOf(iso) !== null;
	const hasRules = hasDateRules({
		...ruleSet,
		min: void 0,
		max: void 0
	});
	/** Records a refused pick (the styled calendar speaks it). */
	const refuse = (iso, block, inView) => setRefusal((prev) => ({
		iso,
		view: inView,
		block,
		count: (prev?.count ?? 0) + 1
	}));
	const mounted = useRef(false);
	const selector = view === "days" ? `[data-iso="${focused}"]` : `[data-period="${periodKeyOf(view, focused)}"]`;
	useLayoutEffect(() => {
		const onMount = !mounted.current;
		mounted.current = true;
		if (!pendingFocus.current) return;
		pendingFocus.current = false;
		if (!onMount) {
			focusIn(rootRef.current, selector);
			return;
		}
		const id = requestAnimationFrame(() => focusIn(rootRef.current, selector));
		return () => cancelAnimationFrame(id);
	}, [
		focused,
		view,
		month,
		selector
	]);
	useEffect(() => {
		if (!autoFocus) return;
		const id = window.setTimeout(() => {
			const root = rootRef.current;
			const active = document.activeElement;
			if (root && active instanceof HTMLElement && (root.contains(active) || active.contains(root)) && !active.dataset.iso && !active.dataset.period) focusIn(root, "[data-iso][tabindex=\"0\"], [data-period][tabindex=\"0\"]");
		}, AUTOFOCUS_SETTLE_MS);
		return () => window.clearTimeout(id);
	}, [autoFocus]);
	useEffect(() => {
		if (!drag) return;
		const finish = () => finishDrag(drag);
		const cancel = () => setDrag(null);
		window.addEventListener("pointerup", finish);
		window.addEventListener("pointercancel", cancel);
		return () => {
			window.removeEventListener("pointerup", finish);
			window.removeEventListener("pointercancel", cancel);
		};
	});
	const lastVisible = visibleMonths.at(-1) ?? month;
	const moveFocus = (next) => {
		const target = clampIso(next, min, max);
		if (target < month) setMonth(target);
		else if (target > system.monthEnd(lastVisible)) setMonth(system.addMonths(system.monthStart(target), -(numberOfMonths - 1)));
		pendingFocus.current = true;
		setFocused(target);
		setPointerDay(null);
	};
	const setView = (next) => {
		if (view === "days" && next !== "days" && (focused < month || focused > system.monthEnd(lastVisible))) setFocused(clampIso(sameDayIn(system, month, focused), min, max));
		pendingFocus.current = true;
		setViewState(next);
	};
	const commit = (next) => {
		if (!controlled) setOwn(next);
	};
	/** Reports a day-range value to whichever range-valued mode the options are. */
	const emitRange = (next, details = { reason: "select" }) => {
		if (options.mode === "range") options.onChange?.(next, details);
		else if (isPeriodOptions(options)) options.onChange?.(next, details);
	};
	/** The end of the value `iso` stands on (a period cell: its period's first or last day); `direction` breaks a one-cell range's tie. */
	const endAt = (iso, direction) => {
		if (!rangeMode || !moveEnds) return null;
		const r = asRange(value);
		const isStart = r.start !== null && (unit === "day" ? iso === r.start : periodStart(iso, unit, weekStart) === r.start);
		const isEnd = r.end !== null && (unit === "day" ? iso === r.end : periodEnd(iso, unit, weekStart) === r.end);
		if (isStart && isEnd) return direction < 0 ? "start" : "end";
		return isStart ? "start" : isEnd ? "end" : null;
	};
	/** `from` with `end` moved onto `iso`, snapped to whole periods; null when refused (a disabled target, a range across a disabled day) or unchanged. */
	const movedRange = (from, end, iso) => {
		if (unit === "day" ? isDisabled(iso) : min !== void 0 && periodEnd(iso, unit, weekStart) < min || max !== void 0 && periodStart(iso, unit, weekStart) > max) return null;
		const moved = moveRangeEnd(from, end, iso);
		const range = unit === "day" ? moved.range : {
			start: moved.range.start && periodStart(moved.range.start, unit, weekStart),
			end: moved.range.end && periodEnd(moved.range.end, unit, weekStart)
		};
		if (mode === "range" && !(options.mode === "range" && options.allowDisabledInRange) && rangeCrossesDisabled(range, isDisabled)) return null;
		if (range.start === from.start && range.end === from.end) return null;
		return {
			range,
			end: moved.end
		};
	};
	const commitMove = (next) => {
		commit(next);
		emitRange(next, { reason: "move-end" });
	};
	/** Ends a drag: a drag that moved commits its range (unless it came back to where it began). */
	const finishDrag = (d) => {
		setDrag(null);
		if (!d.moved) return;
		lastDrag.current = {
			from: d.from,
			at: Date.now()
		};
		const r = asRange(value);
		if (d.range.start !== r.start || d.range.end !== r.end) commitMove(d.range);
	};
	/** Selects the period around `iso` (period modes), as one period or as a range end. */
	const selectPeriod = (iso) => {
		const next = rangeMode ? periodRangeClick(asRange(value), iso, unit, weekStart) : periodRangeOf(iso, unit, weekStart);
		commit(next);
		emitRange(next);
	};
	const select = (iso) => {
		const block = blockOf(iso);
		if (block) {
			refuse(iso, block, "days");
			return;
		}
		setFocused(iso);
		if (options.mode === "range") {
			const clicked = periodRangeClick(asRange(value), iso, "day");
			const next = clicked.end && !options.allowDisabledInRange && rangeCrossesDisabled(clicked, isDisabled) ? {
				start: iso,
				end: null
			} : clicked;
			commit(next);
			options.onChange?.(next);
		} else if (options.mode === "multiple") {
			const list = asMultiple(value);
			const has = list.includes(iso);
			if (!has && options.maxSelected !== void 0 && list.length >= options.maxSelected) return;
			const next = has ? list.filter((d) => d !== iso) : [...list, iso].toSorted();
			commit(next);
			options.onChange?.(next);
		} else if (isPeriodOptions(options)) selectPeriod(iso);
		else {
			commit(iso);
			options.onChange?.(iso);
		}
	};
	/** Shift+Arrow on a focused range end: moves that end to `target` and focus with it; false when the focused cell is no end (the arrow then just moves focus). */
	const shiftMoveEnd = (target, e) => {
		const end = endAt(focused, target < focused ? -1 : 1);
		if (!end) return false;
		e.preventDefault();
		const next = movedRange(asRange(value), end, target);
		if (next) {
			commitMove(next.range);
			moveFocus(target);
		}
		return true;
	};
	const onGridKeyDown = (e) => {
		const flip = isRtl(rootRef.current) ? -1 : 1;
		const move = {
			ArrowLeft: () => addDays(focused, -flip),
			ArrowRight: () => addDays(focused, flip),
			ArrowUp: () => addDays(focused, -7),
			ArrowDown: () => addDays(focused, DAYS_IN_WEEK),
			Home: () => startOfWeek(focused, weekStart),
			End: () => addDays(startOfWeek(focused, weekStart), 6),
			PageUp: () => e.shiftKey ? system.addYears(focused, -1) : system.addMonths(focused, -1),
			PageDown: () => e.shiftKey ? system.addYears(focused, 1) : system.addMonths(focused, 1)
		}[e.key];
		if (move && e.shiftKey && ARROW_KEYS.has(e.key) && shiftMoveEnd(move(), e)) return;
		if (move) {
			e.preventDefault();
			moveFocus(move());
		} else if (e.key === "Enter" || e.key === " ") {
			e.preventDefault();
			select(focused);
		}
	};
	const hoveredWeek = unit === "week" && !rangeMode && hover !== null ? periodStart(hover, "week", weekStart) : null;
	/** The selection to draw: the hover preview between range clicks, else the value. */
	const drawnRange = holdsRange ? drag ? drag.range : rangeMode ? previewPeriodRange(asRange(value), hover, unit, weekStart) : asRange(value) : null;
	const compare = options.compareRange;
	const complete = rangeMode && asRange(value).start !== null && asRange(value).end !== null;
	const isSelected = (iso) => {
		if (holdsRange) {
			const r = asRange(value);
			return iso === r.start || iso === r.end;
		}
		if (mode === "multiple") return asMultiple(value).includes(iso);
		return asSingle(value) === iso;
	};
	const dayState = (cell) => ({
		iso: cell.iso,
		day: cell.day,
		inMonth: cell.inMonth,
		hidden: !cell.inMonth && (outsideDays === "hidden" || numberOfMonths > 1),
		selected: isSelected(cell.iso),
		disabled: isDisabled(cell.iso) || !cell.inMonth && outsideDays === "visible",
		today: cell.iso === today,
		focused: cell.iso === focused && cell.inMonth,
		inRange: drawnRange ? inRange(drawnRange, cell.iso) : false,
		rangeStart: drawnRange?.start === cell.iso,
		rangeEnd: drawnRange?.end === cell.iso,
		inCompare: compare ? inRange(compare, cell.iso) : false,
		weekHovered: hoveredWeek !== null && periodStart(cell.iso, "week", weekStart) === hoveredWeek,
		draggable: complete && moveEnds && unit === "day" && (asRange(value).start === cell.iso || asRange(value).end === cell.iso),
		block: blockOf(cell.iso),
		datum: dayData.get(cell.iso),
		loading: dayData.enabled && dayData.isLoading(cell.iso),
		weekend: weekend.includes(weekdayOf(cell.iso))
	});
	/** A period cell's last day (the calendar's month or year end when it is not Gregorian). */
	const periodCellEnd = (pview, start) => {
		if (system.gregorianMonths || pview === "quarters") return periodEnd(start, PERIOD_VIEW_UNIT[pview]);
		return pview === "years" ? system.yearEnd(start) : system.monthEnd(start);
	};
	const periodState = (pview, start) => {
		const end = periodCellEnd(pview, start);
		const sel = pview === baseView && drawnRange ? drawnRange : null;
		const block = periodBlocked(start, end, blockOf, ruleSet);
		return {
			key: periodKeyOf(pview, start),
			start,
			end,
			selected: sel ? sel.start === start || sel.end === end : month >= start && month <= end,
			inRange: sel ? inRange(sel, start) && inRange(sel, end) : false,
			rangeStart: sel?.start === start,
			rangeEnd: sel?.end === end,
			disabled: block !== null,
			current: today >= start && today <= end,
			focused: focused >= start && focused <= end,
			inCompare: compare ? inRange(compare, start) && inRange(compare, end) : false,
			block
		};
	};
	const periods = (pview) => periodPageStarts(pview, focused, system).map((start) => periodState(pview, start));
	/** Drills down from the months view into the calendar month starting on `start`. */
	const drillToMonth = (start) => {
		setMonth(start);
		pendingFocus.current = true;
		setFocused(clampIso(sameDayIn(system, start, focused), min, max));
		setViewState("days");
	};
	/** Drills down from the years view into the calendar year holding `yearDay`. */
	const drillToYear = (yearDay) => {
		const target = clampIso(sameDateInYear(system, yearDay, focused), min, max);
		setMonth(target);
		pendingFocus.current = true;
		setFocused(target);
		setViewState(baseView === "quarters" ? "quarters" : "months");
	};
	const pickMonth = (ym) => drillToMonth(`${ym}-01`);
	const pickYear = (y) => drillToYear(`${String(y).padStart(4, "0")}-01-01`);
	const pickPeriod = (pview, cell) => {
		if (cell.block) {
			refuse(cell.start, cell.block, pview);
			return;
		}
		setFocused(clampIso(cell.focused ? focused : cell.start, min, max));
		if (pview === baseView) selectPeriod(cell.start);
		else if (pview === "years") drillToYear(cell.start);
		else drillToMonth(cell.start);
	};
	const onPeriodKeyDown = (e) => {
		if (view === "days") return;
		const cellUnit = PERIOD_VIEW_UNIT[view];
		const flip = isRtl(rootRef.current) ? -1 : 1;
		const columns = PERIOD_VIEW_COLUMNS[view];
		const page = periodPageStarts(view, focused, system);
		const step = (n) => system.gregorianMonths || view === "quarters" ? addPeriods(focused, cellUnit, n) : view === "years" ? system.addYears(focused, n) : system.addMonths(focused, n);
		const pageStep = (direction) => system.gregorianMonths || view === "quarters" ? addPeriods(focused, cellUnit, direction * page.length) : system.addYears(focused, direction * (view === "years" ? 12 : 1));
		const move = {
			ArrowLeft: () => step(-flip),
			ArrowRight: () => step(flip),
			ArrowUp: () => step(-columns),
			ArrowDown: () => step(columns),
			Home: () => page[0] ?? focused,
			End: () => page[page.length - 1] ?? focused,
			PageUp: () => pageStep(-1),
			PageDown: () => pageStep(1)
		}[e.key];
		if (!move) return;
		if (e.shiftKey && ARROW_KEYS.has(e.key) && view === baseView && shiftMoveEnd(move(), e)) return;
		e.preventDefault();
		moveFocus(move());
	};
	const pageStep = pageBehavior === "page" ? numberOfMonths : 1;
	return {
		mode,
		unit,
		baseView,
		locale: labelLocale,
		calendar: system,
		formatter,
		weekStart,
		weekend,
		weekNumbering,
		weekNumber: (rowStart) => weekNumbering === null ? null : weekNumberOf(rowStart, weekNumbering, minimalDays),
		today,
		numberOfMonths,
		min,
		max,
		month,
		months: visibleMonths,
		setMonth,
		view,
		setView,
		value,
		focused,
		moveFocus,
		setFocused,
		setHover: (iso) => {
			setHover(rangeMode || unit === "week" ? iso : null);
			setPointerDay(iso !== null && isDisabled(iso) ? iso : null);
		},
		isDisabled,
		blockOf,
		hasRules,
		dayData,
		refusal,
		pointerDay,
		select,
		canPrev: !(min !== void 0 && addDays(month, -1) < min),
		canNext: !(max !== void 0 && addDays(system.monthEnd(lastVisible), 1) > max),
		prev: () => setMonth(system.addMonths(month, -pageStep)),
		next: () => setMonth(system.addMonths(month, pageStep)),
		weeks: (m) => {
			const grid = calendarMonthGrid(system, m, weekStart);
			return fixedWeeks ? grid : grid.filter((row) => row.some((c) => c.inMonth));
		},
		dayState,
		periods,
		pickPeriod,
		focusPeriod: (cell) => {
			if (!cell.focused) setFocused(cell.start);
		},
		pagePeriods: (pview, direction) => {
			const years = direction * (pview === "years" ? 12 : 1);
			const target = system.gregorianMonths || pview === "quarters" ? addYears(focused, years) : system.addYears(focused, years);
			setFocused(target);
			setMonth(target);
		},
		pickMonth,
		pickYear,
		periodKeyOf,
		onGridKeyDown,
		onPeriodKeyDown,
		rootRef,
		dragging: drag?.end ?? null,
		beginDrag: (iso) => {
			const r = asRange(value);
			if (!complete || unit !== "day") return false;
			const end = endAt(iso, iso === r.start ? -1 : 1);
			if (!end) return false;
			setDrag({
				end,
				range: r,
				from: iso,
				moved: false
			});
			return true;
		},
		dragTo: (iso) => {
			if (!drag) return;
			const next = movedRange(drag.range, drag.end, iso);
			if (next) setDrag({
				...drag,
				end: next.end,
				range: next.range,
				moved: true
			});
		},
		endDrag: () => {
			if (drag) finishDrag(drag);
		},
		isDragClick: (iso) => {
			const last = lastDrag.current;
			if (!last || last.from !== iso || Date.now() - last.at > DRAG_CLICK_WINDOW_MS) return false;
			lastDrag.current = null;
			return true;
		}
	};
}
/** The stable day-button handlers of `state` (see {@link CalendarDayEvents}); never call them during render. */
function useCalendarDayEvents(state) {
	const click = useStableCallback((iso) => {
		if (!state.isDragClick(iso)) state.select(iso);
	});
	const focus = useStableCallback((iso) => state.setFocused(iso));
	const hover = useStableCallback((iso) => state.setHover(iso));
	const beginDrag = useStableCallback((iso) => {
		state.beginDrag(iso);
	});
	return useMemo(() => ({
		click,
		focus,
		hover,
		beginDrag
	}), [
		click,
		focus,
		hover,
		beginDrag
	]);
}
//#endregion
export { PERIOD_CALENDAR_MODES, PERIOD_VIEW_COLUMNS, PERIOD_VIEW_UNIT, YEARS_PER_PAGE, asMultiple, asRange, asSingle, calendarBaseView, calendarModeUnit, firstPick, isRangeCalendarMode, useCalendar, useCalendarDayEvents };
