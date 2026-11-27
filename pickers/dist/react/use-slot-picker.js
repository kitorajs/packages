"use client";
import { addDays, localeWeekStart } from "../core/date.js";
import { localeHourCycle } from "../core/time.js";
import { isoDateAt } from "../core/zone.js";
import { DAY_MS, SLOT_GRID_KEYS, addSlotPages, firstSlotPageStep, formatSlotTime, moveSlotFocus, slotFromValue, slotPageDays, slotPageOf, slotPageRange, slotValueOf, slotsForDay } from "../core/slots.js";
import { detectTimeZone } from "../core/timezone.js";
import { isRtl } from "../dom/rtl.js";
import { useControllableState } from "./use-controllable-state.js";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { useCurrentTime, useDefaultLocale, useHydrated } from "@kitora/primitives/react";
//#region src/react/use-slot-picker.ts
/** The two layouts: a calendar and the picked day's slots, or seven day columns. */
const SLOT_PICKER_LAYOUTS = ["month", "week"];
const DEFAULT_DURATION = 30;
const DEFAULT_DURATION_LIST = [DEFAULT_DURATION];
const NO_SLOTS = [];
const isGridKey = (key) => SLOT_GRID_KEYS.includes(key);
/** The headless slot picker (see the file header). */
function useSlotPicker(options) {
	const { availability, locale: localeOption } = options;
	const locale = useDefaultLocale(localeOption);
	const layout = options.layout ?? "month";
	const durations = options.durations ?? DEFAULT_DURATION_LIST;
	const nowRef = useRef(options.now ?? Date.now);
	nowRef.current = options.now ?? Date.now;
	const renderNow = useCurrentTime();
	const hydrated = useHydrated();
	const [nowMs, setNowMs] = useState(() => options.now ? options.now() : renderNow);
	const startedBeforeHydration = useRef(!hydrated && options.now === void 0);
	useEffect(() => {
		if (!hydrated || !startedBeforeHydration.current) return;
		startedBeforeHydration.current = false;
		setNowMs(nowRef.current());
	}, [hydrated]);
	const weekStart = options.weekStartsOn ?? localeWeekStart(locale);
	const idBase = useId();
	const [duration, setDurationState] = useControllableState({
		value: options.duration,
		defaultValue: options.defaultDuration ?? durations[0] ?? DEFAULT_DURATION,
		onChange: options.onDurationChange
	});
	const [timeZone, setTimeZoneState] = useControllableState({
		value: options.timeZone,
		defaultValue: options.defaultTimeZone ?? "UTC",
		onChange: options.onTimeZoneChange
	});
	const adoptLocalZone = options.timeZone === void 0 && options.defaultTimeZone === void 0;
	const adoptRef = useRef(setTimeZoneState);
	adoptRef.current = setTimeZoneState;
	useEffect(() => {
		if (adoptLocalZone) adoptRef.current(detectTimeZone());
	}, [adoptLocalZone]);
	const toggle = options.hourCycle === "toggle";
	const [ownCycle, setOwnCycle] = useControllableState({
		value: void 0,
		defaultValue: () => options.defaultHourCycle ?? localeHourCycle(locale),
		onChange: options.onHourCycleChange
	});
	const fixedCycle = options.hourCycle === "toggle" ? void 0 : options.hourCycle;
	const hourCycle = toggle ? ownCycle : fixedCycle;
	const today = isoDateAt(nowMs, timeZone);
	const [date, setDateState] = useControllableState({
		value: options.date,
		defaultValue: options.defaultDate ?? null,
		onChange: options.onDateChange
	});
	const pickedDate = options.date ?? options.defaultDate ?? null;
	const monthControlled = layout === "month" && options.month !== void 0;
	const [rawPage, setRawPage] = useControllableState({
		value: monthControlled ? options.month : void 0,
		defaultValue: () => layout === "month" && options.defaultMonth !== void 0 ? options.defaultMonth : pickedDate ?? today,
		onChange: (page) => {
			if (layout === "month") options.onMonthChange?.(page);
		}
	});
	const page = slotPageOf(rawPage, layout, weekStart);
	const setPage = (next) => {
		if (next !== page) setRawPage(next);
	};
	const [search, setSearch] = useState(() => options.month === void 0 && options.defaultMonth === void 0 && pickedDate === null ? {
		home: slotPageOf(today, layout, weekStart),
		select: false
	} : null);
	const [exhausted, setExhausted] = useState(false);
	const [cache, setCache] = useState({});
	const [generation, setGeneration] = useState(0);
	const key = `${timeZone}|${layout}|${page}`;
	const entry = cache[key];
	useEffect(() => {
		if (entry !== void 0) return void 0;
		let live = true;
		availability.load(slotPageRange(page, layout, timeZone)).then((data) => live && setCache((c) => ({
			...c,
			[key]: { data }
		})), (error) => live && setCache((c) => ({
			...c,
			[key]: { error }
		})));
		return () => {
			live = false;
		};
	}, [
		availability,
		entry,
		key,
		page,
		layout,
		timeZone,
		generation
	]);
	const data = entry && "data" in entry ? entry.data : null;
	const loadError = entry && "error" in entry ? entry.error : null;
	const settled = entry !== void 0;
	const r = options.rules;
	const rules = useMemo(() => ({
		duration,
		step: r?.step,
		bufferMinutes: r?.bufferMinutes,
		minNoticeMinutes: r?.minNoticeMinutes,
		horizonDays: r?.horizonDays,
		maxPerDay: r?.maxPerDay
	}), [
		duration,
		r?.step,
		r?.bufferMinutes,
		r?.minNoticeMinutes,
		r?.horizonDays,
		r?.maxPerDay
	]);
	const days = useMemo(() => slotPageDays(page, layout), [page, layout]);
	const slotsByDate = useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		if (!data) return map;
		for (const d of days) map.set(d, d < today ? NO_SLOTS : slotsForDay({
			availability: data.availability,
			busy: data.busy,
			bookings: data.bookings,
			viewerDate: d,
			viewerTimeZone: timeZone,
			rules,
			now: nowMs
		}));
		return map;
	}, [
		data,
		days,
		today,
		timeZone,
		rules,
		nowMs
	]);
	const available = useMemo(() => new Set(days.filter((d) => (slotsByDate.get(d)?.length ?? 0) > 0)), [days, slotsByDate]);
	const slots = useMemo(() => {
		if (!date) return NO_SLOTS;
		const onPage = slotsByDate.get(date);
		if (onPage) return onPage;
		return data ? slotsForDay({
			availability: data.availability,
			busy: data.busy,
			bookings: data.bookings,
			viewerDate: date,
			viewerTimeZone: timeZone,
			rules,
			now: nowMs
		}) : NO_SLOTS;
	}, [
		date,
		slotsByDate,
		data,
		timeZone,
		rules,
		nowMs
	]);
	const [value, setValueState] = useControllableState({
		value: options.value,
		defaultValue: options.defaultValue ?? null
	});
	const parsed = slotFromValue(value);
	const slot = parsed ? slots.find((s) => s.id === parsed.id) ?? parsed : null;
	const { onChange } = options;
	const selectSlot = (next) => {
		if ((next?.id ?? null) === (slot?.id ?? null)) return;
		setValueState(next ? slotValueOf(next) : null);
		onChange?.(next ? slotValueOf(next) : null, {
			slot: next,
			timeZone
		});
	};
	const horizonDays = rules.horizonDays;
	const searchRef = useRef({
		setPage,
		setDateState
	});
	searchRef.current = {
		setPage,
		setDateState
	};
	useEffect(() => {
		if (!search) return;
		if (loadError !== null) {
			setSearch(null);
			return;
		}
		if (!settled) return;
		const step = firstSlotPageStep({
			shown: page,
			hasSlot: available.size > 0,
			home: search.home,
			unit: layout,
			weekStart,
			today,
			now: nowMs,
			timeZone,
			horizonDays
		});
		if (step.done) {
			setSearch(null);
			if (search.select) {
				const first = days.find((d) => available.has(d));
				if (step.found && first) searchRef.current.setDateState(first);
				else setExhausted(true);
			}
		}
		searchRef.current.setPage(step.page);
	}, [
		search,
		loadError,
		settled,
		available,
		page,
		days,
		today,
		nowMs,
		timeZone,
		horizonDays,
		layout,
		weekStart
	]);
	const stopSearch = () => {
		setSearch(null);
		setExhausted(false);
	};
	const goToPage = (next) => {
		stopSearch();
		setPage(slotPageOf(next, layout, weekStart));
	};
	const todayPage = slotPageOf(today, layout, weekStart);
	const horizonDate = horizonDays === void 0 ? void 0 : isoDateAt(nowMs + horizonDays * DAY_MS, timeZone);
	const nextPage = addSlotPages(page, layout, 1);
	const selectDate = (d) => {
		stopSearch();
		setDateState(d);
		if (slot) selectSlot(null);
		if (d && !days.includes(d)) setPage(slotPageOf(d, layout, weekStart));
	};
	/** Picks the next bookable day after the picked one (or from today): on this page, else the page search from here. */
	const nextAvailable = () => {
		const after = date ?? addDays(today, -1);
		const here = days.find((d) => d > after && available.has(d));
		if (here) {
			selectDate(here);
			return;
		}
		const step = firstSlotPageStep({
			shown: page,
			hasSlot: false,
			home: page,
			unit: layout,
			weekStart,
			today,
			now: nowMs,
			timeZone,
			horizonDays
		});
		if (step.done) {
			setExhausted(true);
			return;
		}
		setExhausted(false);
		setSearch({
			home: page,
			select: true
		});
		setPage(step.page);
	};
	const refresh = useCallback(() => {
		setNowMs(nowRef.current());
		setCache({});
		setGeneration((g) => g + 1);
	}, []);
	const setDuration = (minutes) => {
		setDurationState(minutes);
		if (slot) selectSlot(null);
	};
	const setTimeZone = (zone) => {
		if (zone === timeZone) return;
		setTimeZoneState(zone);
		if (slot) setDateState(isoDateAt(slot.start, zone));
	};
	const [focusedId, setFocusedId] = useState(null);
	const slotDomId = (s) => `${idBase}-slot-${s.id}`;
	const isTabStop = (s, shown) => {
		return (shown.find((x) => x.id === focusedId) ?? shown.find((x) => x.id === slot?.id) ?? shown[0])?.id === s.id;
	};
	/** Arrow keys over `columns` (one per day drawn; the month list is one column). */
	const slotKeyDown = (event, columns, s) => {
		if (!isGridKey(event.key)) return;
		const column = columns.findIndex((c) => c.some((x) => x.id === s.id));
		const row = columns[column]?.findIndex((x) => x.id === s.id) ?? -1;
		if (column < 0 || row < 0) return;
		event.preventDefault();
		const to = moveSlotFocus(columns.map((c) => c.length), {
			column,
			row
		}, event.key, isRtl(event.currentTarget));
		const target = to ? columns[to.column]?.[to.row] : void 0;
		if (!target) return;
		setFocusedId(target.id);
		document.getElementById(slotDomId(target))?.focus();
	};
	const dayStatus = (iso) => {
		if (iso < today) return "past";
		if (!days.includes(iso)) return "unknown";
		if (!settled) return "loading";
		return available.has(iso) ? "available" : "none";
	};
	return {
		/** The layout drawn: `month` or `week`. */
		layout,
		/** The caller's BCP 47 locale (undefined: the browser's). */
		locale,
		/** Whether the whole picker is disabled. */
		disabled: options.disabled ?? false,
		/** The meeting lengths offered, in minutes. */
		durations,
		/** The meeting length in minutes. */
		duration,
		/** Picks a meeting length; clears the picked slot. */
		setDuration,
		/** The slot rules in force, with the duration. */
		rules,
		/** The invitee's zone (UTC until the browser's is adopted after mount). */
		timeZone,
		/** Switches the invitee's zone; the picked slot stays and the picked day follows it. */
		setTimeZone,
		/** The zone row: a switch (`true`), the zone shown fixed (`"locked"`), or nothing (`false`). */
		zonePicker: options.zonePicker ?? true,
		/** The zones the switch offers (undefined: every zone). */
		timeZones: options.timeZones,
		/** The clock times are shown in, or undefined for the locale's. */
		hourCycle,
		/** Whether the invitee can flip between a 12- and a 24-hour clock. */
		hourCycleToggle: toggle,
		/** Sets the clock the toggle shows. */
		setHourCycle: setOwnCycle,
		/** Whether a day's slots are grouped into morning, afternoon and evening. */
		groupByDayPart: options.groupByDayPart ?? false,
		/** Whether each slot shows its seats left. */
		capacity: options.capacity ?? false,
		/** The first day of the week (`weekStartsOn`, else the locale's). */
		weekStart,
		/** Today in the invitee's zone. */
		today,
		/** The page on screen: the 1st of the month, or the week's first day. */
		page,
		/** The days of the page on screen. */
		days,
		/** Shows the page holding a day; stops any page search. */
		goToPage,
		/** Shows the previous page. */
		prev: () => goToPage(addSlotPages(page, layout, -1)),
		/** Shows the next page. */
		next: () => goToPage(nextPage),
		/** Whether there is an earlier page to show (not before today's). */
		canPrev: page > todayPage,
		/** Whether there is a later page to show (not past the horizon). */
		canNext: horizonDate === void 0 || nextPage <= horizonDate,
		/** The last bookable day under the horizon, if there is one. */
		horizonDate,
		/** Still choosing the page (the search) or waiting for its data. */
		loading: (!settled || search !== null) && loadError === null,
		/** Why the page on screen failed to load, or null; kept until `refresh()`. */
		loadError,
		/** The page loaded and has no bookable day (and no search is running). */
		empty: settled && loadError === null && search === null && available.size === 0,
		/** "Next available" looked as far as it may and found nothing. */
		exhausted,
		/** Whether a day of the page on screen has a bookable slot. */
		isAvailable: (d) => available.has(d),
		/** What a day looks like to a calendar: past, loading, available, none, or unknown (off the page). */
		dayStatus,
		/** The bookable slots of a day on the page on screen. */
		slotsOn: (d) => slotsByDate.get(d) ?? NO_SLOTS,
		/** The picked day in the invitee's zone, or null. */
		date,
		/** Picks a day (null clears it), clears the picked slot and shows the day's page. */
		selectDate,
		/** Picks the next bookable day after the picked one (or from today): on this page, else by paging forward. */
		nextAvailable,
		/** The bookable slots of the picked day. */
		slots,
		/** The picked slot (with its seats left when on screen), or null. */
		slot,
		/** The picked slot as `{ start, end }` UTC instants, or null. */
		value: slot ? slotValueOf(slot) : null,
		/** Picks a slot (null clears it) and reports it through `onChange`. */
		selectSlot,
		/** Re-reads the clock and reloads every page. */
		refresh,
		/** A slot time (epoch ms) as text in the invitee's zone, locale and clock. */
		formatTime: (epoch) => formatSlotTime(epoch, timeZone, locale, hourCycle),
		/** The DOM id of a slot's button. */
		slotDomId,
		/** Whether a slot is the roving tab stop among the slots shown. */
		isTabStop,
		/** The slot buttons' keyboard map, over the columns drawn (one per day; the month list is one column). */
		slotKeyDown,
		/** Makes a slot the roving tab stop (a button's own focus event). */
		setFocusedSlot: (s) => setFocusedId(s.id)
	};
}
//#endregion
export { SLOT_PICKER_LAYOUTS, useSlotPicker };
