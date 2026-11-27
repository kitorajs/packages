"use client";
import { SECONDS_PER_HOUR, dayPeriodOf, formatTimeAt, hourFrom12, isoTimeSeconds, localeHourCycle, nowIsoTime, parseIsoTime, timeColumnValues, timeGrid, toIsoTime } from "../core/time.js";
import { dayPeriodLabels } from "../core/segments.js";
import { zonedDayTimes } from "../core/zone.js";
import { zoneAbbreviation } from "../core/timezone.js";
import { useMemo } from "react";
import { useCurrentTime, useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
//#region src/react/use-time-panel.ts
/** The two ways to draw a time panel. */
const TIME_PANEL_VIEWS = ["list", "columns"];
/** The list's default minutes between times (the older `TimeList` default). */
const DEFAULT_LIST_MINUTES = 30;
/** An empty value picked from the minute or second column starts in this hour (a working hour, like the segments' ↑), when allowed. */
const FALLBACK_HOUR = 9;
const PERIOD_AM = 0;
const PERIOD_PM = 1;
const twoDigits = (n) => String(n).padStart(2, "0");
/** The headless time panel (see file header). */
function useTimePanel(options) {
	const { value, onChange, view = "list", precision = "minute", min, max, isTimeDisabled, timeZone, date, locale: localeOption, presets = [] } = options;
	const locale = useDefaultLocale(localeOption);
	const nowMs = useCurrentTime();
	const hostZone = useDefaultTimeZone();
	const hourCycle = options.hourCycle ?? localeHourCycle(locale);
	const steps = {
		minuteStep: options.minuteStep ?? 1,
		secondStep: options.secondStep
	};
	const withSeconds = precision === "second";
	const occurrence = options.occurrence ?? "earlier";
	const listStep = precision === "hour" ? SECONDS_PER_HOUR : Math.max(1, Math.floor(options.minuteStep ?? 30)) * 60;
	const zoned = timeZone !== void 0 && date !== void 0 && date !== null;
	const zoneTimes = useMemo(() => zoned && view === "list" ? zonedDayTimes(date, timeZone, listStep, withSeconds) : null, [
		zoned,
		view,
		date,
		timeZone,
		listStep,
		withSeconds
	]);
	const existing = useMemo(() => zoned ? new Set(zonedDayTimes(date, timeZone, 60).map((z) => z.time)) : null, [
		zoned,
		date,
		timeZone
	]);
	const lo = isoTimeSeconds(min);
	const hi = isoTimeSeconds(max);
	const isAllowed = (time) => {
		const s = isoTimeSeconds(time);
		if (s === null) return false;
		if (lo !== null && s < lo || hi !== null && s > hi) return false;
		if (existing && !existing.has(time.slice(0, 5))) return false;
		return !(isTimeDisabled?.(time) ?? false);
	};
	const current = parseIsoTime(value);
	const currentSeconds = isoTimeSeconds(value);
	const timeOf = (t) => toIsoTime(t, withSeconds);
	let slots = [];
	if (view === "list") {
		const label = (time) => formatTimeAt(time, precision, locale, options.hourCycle);
		const inBounds = (time) => {
			const s = isoTimeSeconds(time) ?? 0;
			return (lo === null || s >= lo) && (hi === null || s <= hi);
		};
		slots = zoneTimes ? zoneTimes.filter((z) => inBounds(z.time)).map((z) => ({
			key: z.occurrence === "later" ? `${z.time}@later` : z.time,
			time: z.time,
			label: z.occurrence === "only" ? label(z.time) : `${label(z.time)} ${zoneAbbreviation(timeZone ?? "UTC", z.epochMs, locale)}`,
			disabled: isTimeDisabled?.(z.time) ?? false,
			selected: currentSeconds !== null && isoTimeSeconds(z.time) === currentSeconds && (z.occurrence === "only" || z.occurrence === occurrence),
			occurrence: z.occurrence,
			epochMs: z.epochMs
		})) : timeGrid(listStep, precision, min, max).map((time) => ({
			key: time,
			time,
			label: label(time),
			disabled: isTimeDisabled?.(time) ?? false,
			selected: currentSeconds !== null && isoTimeSeconds(time) === currentSeconds,
			occurrence: "only"
		}));
	}
	const minuteValues = timeColumnValues("minute", hourCycle, steps);
	const secondValues = withSeconds ? timeColumnValues("second", hourCycle, steps) : [0];
	/** True when the span `[from, from + length)` in seconds lies wholly outside the bounds (a quick no before trying each time in it). */
	const outside = (from, length) => lo !== null && from + length - 1 < lo || hi !== null && from > hi;
	/** True when some time in `hour` (24-hour), on the grid, may be picked. */
	const hourHasTime = (hour) => {
		if (outside(hour * 3600, 3600)) return false;
		return precision === "hour" ? isAllowed(timeOf({
			hour,
			minute: 0,
			second: 0
		})) : minuteValues.some((minute) => minuteHasTime(hour, minute));
	};
	const minuteHasTime = (hour, minute) => !outside(hour * 3600 + minute * 60, 60) && secondValues.some((second) => isAllowed(timeOf({
		hour,
		minute,
		second
	})));
	/** The first allowed time in `hour`, on the grid. */
	const firstInHour = (hour) => {
		if (precision === "hour") return isAllowed(timeOf({
			hour,
			minute: 0,
			second: 0
		})) ? timeOf({
			hour,
			minute: 0,
			second: 0
		}) : null;
		for (const minute of minuteValues) for (const second of secondValues) if (isAllowed(timeOf({
			hour,
			minute,
			second
		}))) return timeOf({
			hour,
			minute,
			second
		});
		return null;
	};
	const period = current ? dayPeriodOf(current.hour) : PERIOD_AM;
	let columns = [];
	if (view === "columns") {
		const hours = timeColumnValues("hour", hourCycle, steps);
		const toHour24 = (v) => hourCycle === 12 ? hourFrom12(v, period) : v;
		const shownHour = current ? hourCycle === 12 ? current.hour % 12 || 12 : current.hour : void 0;
		const column = (unit, values, selectedValue, text, disabled) => {
			const opts = values.map((v) => ({
				key: `${unit}-${v}`,
				value: v,
				label: text(v),
				disabled: disabled(v),
				selected: v === selectedValue
			}));
			return {
				unit,
				options: opts,
				selectedIndex: opts.findIndex((o) => o.selected)
			};
		};
		columns = [column("hour", hours, shownHour, twoDigits, (v) => !hourHasTime(toHour24(v)))];
		if (precision !== "hour") columns.push(column("minute", minuteValues, current?.minute, twoDigits, (m) => current !== null && !minuteHasTime(current.hour, m)));
		if (withSeconds) columns.push(column("second", secondValues, current?.second, twoDigits, (s) => current !== null && !isAllowed(timeOf({
			hour: current.hour,
			minute: current.minute,
			second: s
		}))));
		if (hourCycle === 12) {
			const labels = dayPeriodLabels(locale);
			const halfHasTime = (p) => hours.some((h) => hourHasTime(hourFrom12(h, p)));
			columns.push(column("dayPeriod", [PERIOD_AM, PERIOD_PM], current ? period : void 0, (p) => labels[p === PERIOD_PM ? 1 : 0], (p) => !halfHasTime(p === PERIOD_PM ? PERIOD_PM : PERIOD_AM)));
		}
	}
	const now = options.now ?? nowIsoTime(timeZone ?? hostZone, new Date(nowMs));
	const presetSteps = view === "list" ? { minuteStep: listStep / 60 } : {
		minuteStep: options.minuteStep,
		secondStep: options.secondStep
	};
	const presetStates = presets.map((preset) => {
		const time = preset.resolve({
			now,
			precision,
			steps: presetSteps
		});
		return {
			preset,
			time,
			disabled: !isAllowed(time)
		};
	});
	/** The details of a pick: with a zone, which pass and its instant. */
	const zoneDetails = (time, pass = "only") => {
		if (!zoneTimes) return {};
		const s = isoTimeSeconds(time);
		const matches = zoneTimes.filter((z) => isoTimeSeconds(z.time) === s);
		const hit = matches.find((z) => z.occurrence === pass) ?? matches[0];
		return hit ? {
			occurrence: hit.occurrence,
			epochMs: hit.epochMs
		} : {};
	};
	const selectColumn = (unit, v) => {
		const fallbackHour = hourHasTime(FALLBACK_HOUR) ? FALLBACK_HOUR : Array.from({ length: 24 }, (_, h) => h).find(hourHasTime) ?? 0;
		const base = current ?? {
			hour: fallbackHour,
			minute: 0,
			second: 0
		};
		let next = base;
		if (unit === "hour") next = {
			...base,
			hour: hourCycle === 12 ? hourFrom12(v, current ? period : PERIOD_AM) : v
		};
		else if (unit === "minute") next = {
			...base,
			minute: v
		};
		else if (unit === "second") next = {
			...base,
			second: v
		};
		else next = {
			...base,
			hour: base.hour % 12 + (v === PERIOD_PM ? 12 : 0)
		};
		let time = timeOf(next);
		if (!isAllowed(time)) time = unit === "hour" || unit === "dayPeriod" ? firstInHour(next.hour) : null;
		if (time) onChange(time, {
			source: "column",
			...zoneDetails(time, "earlier")
		});
	};
	return {
		view,
		precision,
		hourCycle,
		slots,
		selectedSlot: slots.findIndex((s) => s.selected),
		columns,
		presets: presetStates,
		isAllowed,
		selectSlot: (index) => {
			const slot = slots[index];
			if (!slot || slot.disabled) return;
			onChange(slot.time, {
				source: "list",
				...slot.epochMs === void 0 ? {} : {
					occurrence: slot.occurrence,
					epochMs: slot.epochMs
				}
			});
		},
		selectColumn,
		selectPreset: (id) => {
			const hit = presetStates.find((p) => p.preset.id === id);
			if (!hit || hit.disabled) return;
			onChange(hit.time, {
				source: "preset",
				preset: id,
				...hit.preset.today ? { today: true } : {},
				...zoneDetails(hit.time, "earlier")
			});
		}
	};
}
//#endregion
export { DEFAULT_LIST_MINUTES, TIME_PANEL_VIEWS, useTimePanel };
