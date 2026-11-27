"use client";
import { clampIso, localeWeekStart, parseIsoDate, todayIso } from "../core/date.js";
import { isoTimeSeconds, joinDateTime, parseIsoTime, splitDateTime, timeRangeSeconds, toIsoTime } from "../core/time.js";
import { EMPTY_RANGE, compareRange, lengthBlocked, lengthInDays, rangeLengthIn, rollingPresetId } from "../core/range.js";
import { localeWeekIsoId, periodKey, periodKeyRange, periodRangeOf, periodStart } from "../core/period.js";
import { calendarLocale, calendarMonthsBetween, calendarMonthsFrom, calendarSystem, gregorianMonthsCovering, resolveCalendarId } from "../core/calendars.js";
import { compileDateRules, hasDateRules } from "../core/rules.js";
import { fitRangeToTarget, formatDateTimeText, formatSelectionText, parseSelection, selectionError, shiftSelection, todaySelection } from "../core/parse.js";
import { DEFAULT_DISAMBIGUATION, ZoneDisambiguationError, formatInstant, formatZoned, inspectWallTime, isoDateAt, normalizeTimeZone, parseToEpoch, wallClockAt, wallClockToEpoch } from "../core/zone.js";
import { canonicalZone } from "../core/timezone.js";
import { useControllableState } from "./use-controllable-state.js";
import { useDayData } from "./use-day-data.js";
import { asMultiple, asRange, asSingle, calendarModeUnit, firstPick, isRangeCalendarMode } from "./use-calendar.js";
import { useState } from "react";
import { useCurrentTime, useDefaultLocale, useDefaultTimeZone } from "@kitora/primitives/react";
//#region src/react/use-date-picker.ts
/** The modes with no date: a time or a time range. */
const TIME_MODES = ["time", "time-range"];
/** Every date mode, in the order the gallery's mode switcher lists them (the time modes are `TIME_MODES`). */
const DATE_PICKER_MODES = [
	"single",
	"multiple",
	"range",
	"week",
	"week-range",
	"month",
	"month-range",
	"quarter",
	"quarter-range",
	"year",
	"year-range"
];
/** True for `time` and `time-range`. */
const isTimeMode = (mode) => mode === "time" || mode === "time-range";
/** Where today sits among several visible months (see `DatePickerBaseOptions.anchorMonth`). */
const ANCHOR_MONTHS = ["first", "last"];
/** What a preset pick does: `accept` commits and closes; `stay` loads it (commits without `confirm`) and keeps the surface open. */
const PRESET_BEHAVIORS = ["accept", "stay"];
/** A range's fields: `split` (a start and an end field) or `one` (both ends in one field). */
const DATE_PICKER_FIELDS = ["one", "split"];
/** What a date-time value is (see the file header): a zone-free wall time, a UTC instant, or an RFC 9557 zoned string. */
const DATE_PICKER_VALUE_KINDS = [
	"floating",
	"instant",
	"zoned"
];
/** How the field shows the display zone beside a time: its short name ("EST", "GMT+5:30"), its offset ("UTC-05:00"), or not at all. */
const ZONE_DISPLAYS = [
	"short",
	"offset",
	"none"
];
/** No zone: floating wall times (the default). */
const FLOATING_FRAME = {
	kind: "floating",
	zone: void 0,
	disambiguation: DEFAULT_DISAMBIGUATION
};
/** The field kinds: locale-ordered segments (default) or free text with a parsed preview. */
const DATE_PICKER_INPUTS = ["segments", "text"];
const EMPTY_TIME_RANGE = {
	start: null,
	end: null
};
const isTimeRange = (t) => t !== null && typeof t === "object";
/** A time selection as one time (null for a range). */
const asTime = (t) => typeof t === "string" ? t : null;
/** A time selection as a range (empty for one time). */
const asTimeRange = (t) => isTimeRange(t) ? t : EMPTY_TIME_RANGE;
/** A date-only codec, written in calendar terms. */
function dateCodec(empty, toCalendar, fromCalendar) {
	return {
		empty,
		toParts: (v) => ({
			date: toCalendar(v),
			time: null
		}),
		fromParts: (p) => fromCalendar(p.date)
	};
}
const dayCodec = dateCodec(null, (v) => v, asSingle);
const daysCodec = dateCodec([], (v) => v, asMultiple);
const dayRangeCodec = dateCodec(EMPTY_RANGE, (v) => v, asRange);
/** A month, quarter or year string → the day range it covers. */
const keyedToCalendar = (unit) => (v) => v ? periodKeyRange(v, unit) ?? EMPTY_RANGE : EMPTY_RANGE;
/** A range of month, quarter or year strings → the day range from the first one's first day to the last one's last day. */
const keyedRangeToCalendar = (unit) => (v) => ({
	start: v.start ? periodKeyRange(v.start, unit)?.start ?? null : null,
	end: v.end ? periodKeyRange(v.end, unit)?.end ?? null : null
});
/** A month, quarter or year string ⇄ the day range it covers. */
function keyedCodec(unit) {
	return dateCodec(null, keyedToCalendar(unit), (c) => {
		const r = asRange(c);
		return r.start ? periodKey(r.start, unit) : null;
	});
}
/** A range of month, quarter or year strings ⇄ the day range they cover. */
function keyedRangeCodec(unit) {
	return dateCodec({
		start: null,
		end: null
	}, keyedRangeToCalendar(unit), (c) => {
		const r = asRange(c);
		return {
			start: r.start ? periodKey(r.start, unit) : null,
			end: r.end ? periodKey(r.end, unit) : null
		};
	});
}
/** A time of day ⇄ the time half (no date). */
const timeCodec = {
	empty: null,
	toParts: (v) => ({
		date: null,
		time: v
	}),
	fromParts: (p) => asTime(p.time)
};
const timeRangeCodec = {
	empty: EMPTY_TIME_RANGE,
	toParts: (v) => ({
		date: null,
		time: v
	}),
	fromParts: (p) => asTimeRange(p.time)
};
/** A floating date-time ⇄ its day and its time (null unless both are in). */
const dateTimeCodec = {
	empty: null,
	toParts: (v) => {
		const { date, time } = splitDateTime(v);
		return {
			date,
			time
		};
	},
	fromParts: (p) => joinDateTime(asSingle(p.date), asTime(p.time))
};
/** A range of floating date-times ⇄ a day range and a time range (each end null unless its day and time are both in). */
const dateTimeRangeCodec = {
	empty: {
		start: null,
		end: null
	},
	toParts: (v) => {
		const start = splitDateTime(v.start);
		const end = splitDateTime(v.end);
		return {
			date: {
				start: start.date,
				end: end.date
			},
			time: {
				start: start.time,
				end: end.time
			}
		};
	},
	fromParts: (p) => {
		const r = asRange(p.date);
		const t = asTimeRange(p.time);
		return {
			start: joinDateTime(r.start, t.start),
			end: joinDateTime(r.end, t.end)
		};
	}
};
/** An instant as the wall date and time in `zone` (seconds only at `second` precision), with its pass when the wall time repeats. */
function wallPartsAt(epochMs, zone, withSeconds) {
	const w = wallClockAt(epochMs, zone);
	const r = inspectWallTime(w, zone);
	const later = r.instants[1];
	return {
		date: isoDateAt(epochMs, zone),
		time: toIsoTime({
			hour: w.hour,
			minute: w.minute,
			second: w.second
		}, withSeconds),
		...r.kind === "overlap" ? { pass: later !== void 0 && epochMs >= later ? "later" : "earlier" } : {}
	};
}
/**
* A wall date and time in `zone` as epoch milliseconds through the one
* conversion (`core/zone.ts`): the time list's `pass` wins, else
* `disambiguation`. Under `reject` a skipped or repeated time gives its code
* instead; null while either half is missing.
*/
function wallToEpoch(date, time, zone, disambiguation, pass) {
	const d = parseIsoDate(date ?? "");
	const t = parseIsoTime(time);
	if (!d || !t) return null;
	try {
		return wallClockToEpoch({
			year: d.year,
			month: d.month,
			day: d.day,
			hour: t.hour,
			minute: t.minute,
			second: t.second
		}, zone, pass ?? disambiguation);
	} catch (error) {
		if (error instanceof ZoneDisambiguationError) return error.code;
		throw error;
	}
}
/** One end's value string in a frame: an instant or an RFC 9557 string (null when incomplete or refused under `reject`). */
function zonedString(date, time, frame, zone, pass) {
	const epoch = wallToEpoch(date, time, zone, frame.disambiguation, pass);
	if (typeof epoch !== "number") return null;
	return frame.kind === "zoned" ? formatZoned(epoch, zone) : formatInstant(epoch);
}
/** Any stored date-time string (instant, RFC 9557, offset string, or a floating wall time read in `zone`) as wall parts in `zone`; empty when it names no instant. */
function readZoned(value, zone, frame, withSeconds) {
	if (!value) return {
		date: null,
		time: null
	};
	const epoch = parseToEpoch(value, {
		timeZone: zone,
		disambiguation: frame.disambiguation
	});
	return epoch === null ? {
		date: null,
		time: null
	} : wallPartsAt(epoch, zone, withSeconds);
}
/** The date-time codecs, per mode, for a frame: floating strings as before, or instants / RFC 9557 strings converted through the display zone. */
function dateTimeCodecs(frame, withSeconds) {
	const zone = frame.zone;
	if (frame.kind === "floating" || zone === void 0) return {
		single: dateTimeCodec,
		range: dateTimeRangeCodec
	};
	const passOf = (start, end) => ({
		...start ? { start } : {},
		...end ? { end } : {}
	});
	return {
		single: {
			empty: null,
			toParts: (v) => {
				const w = readZoned(v, zone, frame, withSeconds);
				return {
					date: w.date,
					time: w.time,
					occurrence: passOf(w.pass)
				};
			},
			fromParts: (p) => zonedString(asSingle(p.date), asTime(p.time), frame, zone, p.occurrence?.start)
		},
		range: {
			empty: {
				start: null,
				end: null
			},
			toParts: (v) => {
				const a = readZoned(v.start, zone, frame, withSeconds);
				const b = readZoned(v.end, zone, frame, withSeconds);
				return {
					date: {
						start: a.date,
						end: b.date
					},
					time: {
						start: a.time,
						end: b.time
					},
					occurrence: passOf(a.pass, b.pass)
				};
			},
			fromParts: (p) => {
				const r = asRange(p.date);
				const t = asTimeRange(p.time);
				return {
					start: zonedString(r.start, t.start, frame, zone, p.occurrence?.start),
					end: zonedString(r.end, t.end, frame, zone, p.occurrence?.end)
				};
			}
		}
	};
}
/** One codec per mode; the mapped type ties each mode to its own value type. */
const MODE_CODECS = {
	single: dayCodec,
	multiple: daysCodec,
	range: dayRangeCodec,
	week: dayRangeCodec,
	"week-range": dayRangeCodec,
	month: keyedCodec("month"),
	"month-range": keyedRangeCodec("month"),
	quarter: keyedCodec("quarter"),
	"quarter-range": keyedRangeCodec("quarter"),
	year: keyedCodec("year"),
	"year-range": keyedRangeCodec("year"),
	time: timeCodec,
	"time-range": timeRangeCodec
};
/** A mode's codec, typed for that mode. */
const codecOf = (mode) => MODE_CODECS[mode];
/** Binds typed props through a codec of the same value type: the one place the value type is known. `codecIn` gives the codec for another zone (date-only codecs ignore it). */
function bindWith(mode, timed, codec, props, frame = FLOATING_FRAME, codecIn = () => codec) {
	const read = (v) => {
		const preset = rollingPresetId(v);
		return preset === void 0 ? codec.toParts(v) : {
			...codec.toParts(v),
			preset
		};
	};
	const write = (parts, c = codec) => withPreset(c.fromParts(parts), parts.preset);
	return {
		frame,
		emitIn: (zone, next, details) => props.onChange?.(write(next, codecIn(zone)), details),
		mode,
		timed,
		controlled: props.value === void 0 ? void 0 : read(props.value),
		initial: read(props.defaultValue ?? codec.empty),
		empty: codec.toParts(codec.empty),
		emit: (next, details) => props.onChange?.(write(next), details),
		publicValue: (parts) => write(parts),
		fromPublic: (value) => publicToParts(mode, timed, value, frame)
	};
}
/** A `{ start, end }` value with its preset id added (a rolling range); any other value as it is. */
function withPreset(value, preset) {
	if (preset === void 0 || value === null || typeof value !== "object" || Array.isArray(value)) return value;
	return {
		preset,
		...value
	};
}
/** Binds a mode's typed props at day granularity (and the time modes) (see {@link DatePickerBinding}). */
function bindDatePicker(mode, props) {
	return bindWith(mode, isTimeMode(mode), codecOf(mode), props);
}
/** Binds `single` or `range` at a time granularity: the value is a date-time (floating, instant or zoned per `frame`), or a range of them. */
function bindDateTimePicker(mode, props, frame = FLOATING_FRAME, withSeconds = false) {
	const codec = dateTimeCodecs(frame, withSeconds)[mode];
	const codecIn = (zone) => dateTimeCodecs({
		...frame,
		zone
	}, withSeconds)[mode];
	return bindWith(mode, true, codec, props, frame, codecIn);
}
/** Binds whichever mode and granularity the options are (the switch narrows each case to its own value type); `frame` is the value frame of a date-time (see `useDisplayZone`). */
function bindAnyDatePicker(props, frame = FLOATING_FRAME) {
	const withSeconds = props.granularity === "second";
	const dated = (b) => ({
		...b,
		frame
	});
	switch (props.mode) {
		case void 0:
		case "single": return props.granularity === void 0 || props.granularity === "day" ? dated(bindDatePicker("single", props)) : bindDateTimePicker("single", props, frame, withSeconds);
		case "range": return props.granularity === void 0 || props.granularity === "day" ? dated(bindDatePicker("range", props)) : bindDateTimePicker("range", props, frame, withSeconds);
		case "multiple": return dated(bindDatePicker("multiple", props));
		case "week": return dated(bindDatePicker("week", props));
		case "week-range": return dated(bindDatePicker("week-range", props));
		case "month": return dated(bindDatePicker("month", props));
		case "month-range": return dated(bindDatePicker("month-range", props));
		case "quarter": return dated(bindDatePicker("quarter", props));
		case "quarter-range": return dated(bindDatePicker("quarter-range", props));
		case "year": return dated(bindDatePicker("year", props));
		case "year-range": return dated(bindDatePicker("year-range", props));
		case "time": return dated(bindDatePicker("time", props));
		case "time-range": return dated(bindDatePicker("time-range", props));
	}
}
const isMultipleValue = (v) => Array.isArray(v);
/** A public value in parts, by mode (read by shape, so it needs no cast); a date-time is read in `frame`. */
function publicToParts(mode, timed, value, frame) {
	if (isMultipleValue(value)) return {
		date: value,
		time: null
	};
	if (isTimeMode(mode)) return mode === "time" ? timeCodec.toParts(typeof value === "string" ? value : null) : timeRangeCodec.toParts(value === null || typeof value === "string" ? EMPTY_TIME_RANGE : value);
	if (timed) {
		const codecs = dateTimeCodecs(frame, true);
		return typeof value === "string" || value === null ? codecs.single.toParts(value) : codecs.range.toParts(value);
	}
	const unit = calendarModeUnit(calendarModeOf(mode));
	const keyed = unit === "month" || unit === "quarter" || unit === "year" ? unit : null;
	if (typeof value === "string" || value === null) return {
		date: keyed ? keyedToCalendar(keyed)(value) : value,
		time: null
	};
	return {
		date: keyed ? keyedRangeToCalendar(keyed)(value) : value,
		time: null
	};
}
/** The calendar mode behind a picker mode (the time modes have no calendar; their shapes are single and range). */
const calendarModeOf = (mode) => mode === "time" ? "single" : mode === "time-range" ? "range" : mode;
/** True when a value may be committed: a day, a complete range, or any list. */
function isCompleteValue(value) {
	if (value === null) return false;
	if (typeof value === "string" || Array.isArray(value)) return true;
	const r = asRange(value);
	return r.start !== null && r.end !== null;
}
/** The ISO week id of a week mode's value, or the interval of a week range's first and last weeks. */
function weekIdOf(value, weekStart) {
	const r = asRange(value);
	if (!r.start || !r.end) return void 0;
	const first = localeWeekIsoId(r.start);
	const last = localeWeekIsoId(periodStart(r.end, "week", weekStart));
	return first === last ? first : `${first}/${last}`;
}
/** Two calendar values hold the same days (a preset's fitted value against the draft). */
function sameCalendarValue(a, b) {
	if (a === null || b === null || typeof a === "string" || typeof b === "string") return a === b;
	if (Array.isArray(a) || Array.isArray(b)) {
		const x = asMultiple(a);
		const y = asMultiple(b);
		return Array.isArray(a) && Array.isArray(b) && x.length === y.length && x.every((d, i) => d === y[i]);
	}
	const x = asRange(a);
	const y = asRange(b);
	return x.start === y.start && x.end === y.end;
}
/** Parts without a rolling preset id (any edit but a preset pick makes the value fixed). */
const withoutPreset = (p) => p.preset === void 0 ? p : {
	date: p.date,
	time: p.time,
	...p.occurrence ? { occurrence: p.occurrence } : {}
};
/** A range's day half with at least one end (an open-ended value). */
const hasAnyEnd = (date) => asRange(date).start !== null || asRange(date).end !== null;
const isPeriodMode = (mode) => mode !== "single" && mode !== "multiple" && mode !== "range";
const SECONDS_PER_MINUTE = 60;
/**
* The display zone and value frame from a picker's zone options: a zone is
* set by `timeZone`, `defaultTimeZone`, a `zonePicker`, or a zone-bound
* `valueKind` (then the host's zone); `valueKind` defaults to `instant` with a
* zone and `floating` without. Zones are normalized (`UTC+05:30` → `+05:30`).
*/
function useDisplayZone(options) {
	const wantsZone = options.timeZone !== void 0 || options.defaultTimeZone !== void 0 || options.zonePicker !== void 0 && options.zonePicker !== false || options.valueKind !== void 0 && options.valueKind !== "floating";
	const [picked, setZone] = useControllableState({
		value: options.timeZone,
		defaultValue: () => options.defaultTimeZone,
		onChange: (next) => next !== void 0 && options.onTimeZoneChange?.(next)
	});
	const hostZone = canonicalZone(useDefaultTimeZone());
	const shown = wantsZone ? normalizeTimeZone(picked ?? hostZone) : void 0;
	return {
		zone: shown,
		setZone: (next) => setZone(normalizeTimeZone(next)),
		frame: {
			kind: shown === void 0 ? "floating" : options.valueKind ?? "instant",
			zone: shown,
			disambiguation: options.disambiguation ?? "compatible"
		}
	};
}
/** The headless picker for a binding (the mode-erased core both `useDatePicker` and the styled root call). */
function useDatePickerBinding(binding, options) {
	const { mode, frame } = binding;
	const zone = frame.zone;
	const { confirm = false, min, max, isDateDisabled, locale: localeOption, numberOfMonths = 1, minLength, maxLength, presets: presetOption = [], disabled = false, readOnly = false, naturalLanguage = true, words, quarterLabel, minTime, maxTime, overnight = false, lengthUnit = "days", rollingPresets = false } = options;
	const calendarMode = calendarModeOf(mode);
	const timeMode = isTimeMode(mode);
	const granularity = options.granularity ?? "day";
	const precision = !binding.timed ? null : granularity === "day" ? "minute" : granularity;
	const hasDate = !timeMode;
	const input = precision === null || mode === "single" ? options.input ?? "segments" : "segments";
	const unit = calendarModeUnit(calendarMode);
	const isRange = isRangeCalendarMode(calendarMode);
	const locale = useDefaultLocale(localeOption);
	const nowMs = useCurrentTime();
	const hostZone = useDefaultTimeZone();
	const today = options.today ?? (zone === void 0 ? todayIso(hostZone, new Date(nowMs)) : isoDateAt(nowMs, zone));
	const weekStart = options.weekStartsOn ?? localeWeekStart(locale);
	const closeOnSelect = options.closeOnSelect ?? mode !== "multiple";
	const openRange = (options.openEnded ?? false) && isRange && hasDate && precision === null;
	/** The shortest range in `lengthUnit` (range mode): a stay needs at least one night. */
	const minIn = mode === "range" ? minLength ?? (lengthUnit === "nights" ? 1 : void 0) : minLength;
	const presets = hasDate ? presetOption : [];
	const ctx = {
		today,
		weekStart
	};
	const presetTarget = {
		selection: mode === "multiple" ? "multiple" : isRange ? "range" : "single",
		unit,
		openEnded: openRange
	};
	/** A preset's day range as this mode's calendar value. */
	const fitPreset = (range) => fitRangeToTarget(range, presetTarget, weekStart);
	/** A rolling value's date half re-resolved against today (its stored ends when the id is unknown); without `rollingPresets` the id is dropped. */
	const resolveRolling = (p) => {
		if (p.preset === void 0) return p;
		if (!rollingPresets) return withoutPreset(p);
		const found = presets.find((x) => x.id === p.preset);
		return found ? {
			...p,
			date: fitPreset(found.resolve(ctx))
		} : p;
	};
	const [own, setOwn] = useState(binding.initial);
	const [draftState, setDraft] = useState(binding.controlled ?? binding.initial);
	const [partsZone, setPartsZone] = useState(zone);
	if (partsZone !== zone) {
		setPartsZone(zone);
		if (frame.kind !== "floating" && partsZone !== void 0 && zone !== void 0) {
			const move = (p) => rezoneParts(p, partsZone, zone, frame, precision === "second");
			setOwn(move);
			setDraft(move);
		}
	}
	const valueParts = resolveRolling(binding.controlled !== void 0 ? binding.controlled : own);
	const value = valueParts.date;
	const [commits, setCommits] = useState(0);
	const calendarId = hasDate && (unit === "day" || unit === "week") ? resolveCalendarId(options.calendar, locale) : "gregory";
	const system = calendarSystem(calendarId);
	/** Months before the anchor month: today (or a one-month preset) opens in the last visible month, or with `anchorMonth="first"` in the first. */
	const monthsBefore = options.anchorMonth === "first" ? 0 : numberOfMonths - 1;
	const startMonth = (v) => clampIso(firstPick(v) ?? system.addMonths(today, -monthsBefore), min, max);
	const [ownMonth, setMonth] = useState(() => firstPick(value) === null ? null : startMonth(value));
	const heldMonth = ownMonth ?? startMonth(null);
	const month = options.trimMonthsToMax ? clampIso(heldMonth, min, max) : heldMonth;
	const visibleMonths = options.trimMonthsToMax && max !== void 0 ? Math.max(1, Math.min(numberOfMonths, calendarMonthsBetween(system, month, max) + 1)) : numberOfMonths;
	const dayData = useDayData({
		load: hasDate ? options.dayData : void 0,
		months: gregorianMonthsCovering(system, calendarMonthsFrom(system, month, visibleMonths)),
		key: options.dayDataKey,
		fetch: "attached"
	});
	const ruleSet = {
		min,
		max,
		disablePast: options.disablePast,
		disableFuture: options.disableFuture,
		today,
		rules: options.rules,
		isDateDisabled,
		dayData: dayData.enabled ? dayData.get : void 0
	};
	const blockOf = compileDateRules(ruleSet);
	const anyRule = hasDateRules({
		...ruleSet,
		min: void 0,
		max: void 0
	});
	/** Every rule as one boolean (what the typed-value checks and the parser read). */
	const isBlocked = (iso) => blockOf(iso) !== null;
	const selectionBlock = (v) => {
		const days = v === null ? [] : typeof v === "string" ? [v] : Array.isArray(v) ? v : [asRange(v).start, asRange(v).end];
		for (const day of days) {
			const block = day === null ? null : blockOf(day);
			if (block) return block;
		}
		return null;
	};
	const [open, setOpenState] = useControllableState({
		value: options.open,
		defaultValue: options.defaultOpen ?? false,
		onChange: options.onOpenChange
	});
	/** Every half the value needs is in: a day (or a whole range) and, with a time, its time(s). */
	const isComplete = (p) => {
		const dateOk = !hasDate || mode === "multiple" || isCompleteValue(p.date) || openRange && hasAnyEnd(p.date);
		if (precision === null) return dateOk;
		const t = isRange ? asTimeRange(p.time) : null;
		return dateOk && (t ? t.start !== null && t.end !== null : asTime(p.time) !== null);
	};
	const hasAny = (p) => {
		const d = p.date;
		const dateAny = d !== null && (typeof d === "string" || (Array.isArray(d) ? d.length > 0 : asRange(d).start !== null || asRange(d).end !== null));
		const t = p.time;
		return dateAny || t !== null && (typeof t === "string" || t.start !== null || t.end !== null);
	};
	const pending = !isComplete(draftState) && hasAny(draftState);
	const draftParts = confirm || pending ? draftState : valueParts;
	const draft = draftParts.date;
	const setOpen = (next) => {
		if (next) {
			setDraft(valueParts);
			setMonth(startMonth(value));
		}
		setOpenState(next);
	};
	const zonedValue = precision !== null && hasDate && frame.kind !== "floating" && zone !== void 0;
	/** The instant of one end's wall time (any frame with a zone: a floating value is read in it for the labels); null when incomplete, refused or zone-free. */
	const instantOf = (p, end) => {
		if (zone === void 0 || precision === null || !hasDate) return null;
		const epoch = wallToEpoch(isRange ? asRange(p.date)[end] : asSingle(p.date), isRange ? asTimeRange(p.time)[end] : asTime(p.time), zone, frame.kind === "floating" ? DEFAULT_DISAMBIGUATION : frame.disambiguation, p.occurrence?.[end]);
		return typeof epoch === "number" ? epoch : null;
	};
	const instantsOf = (p) => ({
		start: instantOf(p, "start"),
		end: isRange ? instantOf(p, "end") : null
	});
	/** Under `reject`, the code of an end whose wall time a DST change skips or repeats (a listed pass is never ambiguous). */
	const zoneError = (p) => {
		if (!zonedValue || zone === void 0 || frame.disambiguation !== "reject") return void 0;
		for (const end of isRange ? ["start", "end"] : ["start"]) {
			const epoch = wallToEpoch(isRange ? asRange(p.date)[end] : asSingle(p.date), isRange ? asTimeRange(p.time)[end] : asTime(p.time), zone, "reject", p.occurrence?.[end]);
			if (typeof epoch === "string") return epoch;
		}
	};
	const compareAvailable = options.compare !== void 0 && hasDate && mode !== "multiple" && precision === null;
	const [compareKind, setCompareKind] = useState(options.compare ?? "previous-period");
	const [compareOn, setCompareOn] = useControllableState({
		value: options.compareEnabled,
		defaultValue: options.defaultCompareEnabled ?? false
	});
	/** The compare days of a date value (a single day compares as a one-day range); null when off, unavailable or incomplete. */
	const compareDaysOf = (date, on = compareOn, kind = compareKind) => {
		if (!compareAvailable || !on) return null;
		const range = typeof date === "string" ? {
			start: date,
			end: date
		} : asRange(date);
		if (!range.start || !range.end) return null;
		return compareRange(range, kind, unit);
	};
	/** Compare days in the value's own form (a day, a month key, a range of them). */
	const comparePublic = (days) => days === null ? void 0 : binding.publicValue({
		date: mode === "single" ? days.start : days,
		time: null
	});
	/** The details with the compare range of `date` when compare is on. */
	const withCompare = (details, date, on, kind) => {
		const compare = comparePublic(compareDaysOf(date, on, kind));
		return compare === void 0 ? details : {
			...details,
			compare
		};
	};
	const commitParts = (next, details) => {
		if (binding.controlled === void 0) setOwn(next);
		setDraft(next);
		setCommits((n) => n + 1);
		const zoneCode = details.error === void 0 ? zoneError(next) : void 0;
		const withZone = withCompare(zoneCode ? {
			...details,
			error: zoneCode
		} : details, next.date);
		binding.emit(next, unit === "week" ? {
			...withZone,
			isoWeek: weekIdOf(next.date, weekStart)
		} : withZone);
	};
	/** Turns the compare period on or off or switches its kind, and re-emits a complete value with its new compare range (source `compare`). */
	const changeCompare = (on, kind) => {
		setCompareOn(on);
		setCompareKind(kind);
		options.onCompareChange?.(on, kind);
		if (isComplete(valueParts) && hasAnyEnd(typeof valueParts.date === "string" ? {
			start: valueParts.date,
			end: null
		} : valueParts.date)) binding.emit(valueParts, withCompare({ source: "compare" }, valueParts.date, on, kind));
	};
	const setTimeZone = (next) => {
		const to = normalizeTimeZone(next);
		if (to === zone) return;
		options.onTimeZoneChange?.(to);
		if (zonedValue && zone !== void 0 && frame.kind === "zoned" && isComplete(valueParts)) binding.emitIn(to, rezoneParts(valueParts, zone, to, frame, precision === "second"), { source: "zone" });
	};
	const commit = (next, details) => commitParts({
		date: next,
		time: draftParts.time
	}, details);
	const boundOf = (bound, date) => typeof bound === "function" ? bound(date) : bound;
	const seconds = (t) => isoTimeSeconds(t);
	const lengthSeconds = (start, end) => timeRangeSeconds(start, end, overnight) ?? 0;
	/** True when the end time would make a `time-range` shorter or longer than its bounds (in minutes), or run backwards without `overnight`. */
	const timeRangeBlocked = (start, end) => {
		if (mode !== "time-range" || start === null) return false;
		const length = lengthSeconds(start, end);
		if (length < 0 || !overnight && length === 0 && minLength !== void 0 && minLength > 0) return true;
		return minLength !== void 0 && length < minLength * SECONDS_PER_MINUTE || maxLength !== void 0 && length > maxLength * SECONDS_PER_MINUTE;
	};
	/** The rule one time on one date breaks, if any. */
	const timeRuleError = (time, date) => {
		if (time === null) return void 0;
		const s = seconds(time) ?? 0;
		const lo = seconds(boundOf(minTime, date));
		const hi = seconds(boundOf(maxTime, date));
		if (lo !== null && s < lo || hi !== null && s > hi) return "out-of-range";
		return options.isTimeDisabled?.(time, date) ? "disabled" : void 0;
	};
	/** The rule a value's time half breaks: either end's bounds, an end before its start, a time range's length. */
	const timeError = (p) => {
		if (precision === null) return void 0;
		if (!isRange) return timeRuleError(asTime(p.time), asSingle(p.date));
		const r = asRange(p.date);
		const t = asTimeRange(p.time);
		const ends = timeRuleError(t.start, r.start) ?? timeRuleError(t.end, r.end);
		if (ends) return ends;
		if (t.start === null || t.end === null) return void 0;
		if (mode === "time-range") return timeRangeBlocked(t.start, t.end) ? "out-of-range" : void 0;
		return r.start !== null && r.start === r.end && (seconds(t.end) ?? 0) < (seconds(t.start) ?? 0) ? "out-of-range" : void 0;
	};
	const target = presetTarget;
	const rules = {
		min,
		max,
		isDateDisabled: anyRule ? isBlocked : void 0
	};
	const ruleError = (p) => (hasDate ? selectionError(p.date, unit, rules) : void 0) ?? zoneError(p) ?? timeError(p);
	/** Commits with the rule error the value breaks, if any. */
	const commitChecked = (next, source) => {
		const error = ruleError(next);
		commitParts(next, error ? {
			source,
			error
		} : { source });
	};
	/** A single date-time's parsed time cut to the precision (an hour picker reads "3:30 pm" as 15:00, a minute picker drops seconds). */
	const toPrecision = (time) => {
		const t = parseIsoTime(time);
		if (!t || precision === null) return time;
		return toIsoTime({
			hour: t.hour,
			minute: precision === "hour" ? 0 : t.minute,
			second: precision === "second" ? t.second : 0
		}, precision === "second");
	};
	const parse = (text, opts = {}) => {
		const outcome = parseSelection(text, target, {
			today,
			locale,
			weekStart,
			words,
			naturalLanguage: opts.naturalLanguage ?? naturalLanguage,
			...rules
		});
		return outcome.ok && outcome.time !== void 0 && precision !== null && !isRange ? {
			...outcome,
			time: toPrecision(outcome.time)
		} : outcome;
	};
	const formatText = (v) => formatSelectionText(v, target, {
		locale,
		weekStart,
		quarterLabel
	});
	/** The text field's text: the value's text, with its time for a single date-time (read back by `parse`). */
	const valueText = () => {
		const time = precision !== null && mode === "single" ? asTime(valueParts.time) : null;
		const day = asSingle(value);
		if (time === null || day === null) return formatText(value);
		return formatDateTimeText(day, time, {
			locale,
			seconds: precision === "second",
			hour12: options.hourCycle === void 0 ? void 0 : options.hourCycle === 12
		});
	};
	const hasDateValue = value !== null && (typeof value === "string" || (Array.isArray(value) ? value.length > 0 : asRange(value).start !== null));
	/** A parse's parts: its date, and its time when it names one (a date-time keeps its time otherwise). */
	const parsedParts = (outcome) => ({
		date: outcome.value,
		time: precision !== null && !isRange && outcome.time ? outcome.time : draftParts.time
	});
	const r = asRange(draft);
	/** True when a complete day range breaks `minLength` / `maxLength` (counted in `lengthUnit`). */
	const outsideLength = (range) => {
		if (mode !== "range" || !range.start || !range.end) return false;
		const length = rangeLengthIn(range, lengthUnit);
		return minIn !== void 0 && length < minIn || maxLength !== void 0 && length > maxLength;
	};
	const tooShort = mode === "range" && isCompleteValue(draft) && minIn !== void 0 && rangeLengthIn(r, lengthUnit) < minIn;
	const canApply = (mode === "multiple" || isComplete(draftParts)) && !tooShort;
	const onCalendarChange = (next, details) => {
		const moved = details?.reason === "move-end";
		if (moved && outsideLength(asRange(next))) return;
		let date = next;
		if (!moved && outsideLength(asRange(next))) {
			const prev = asRange(draft);
			const n = asRange(next);
			date = {
				start: n.start === prev.start ? n.end : n.start,
				end: null
			};
		}
		const parts = {
			date,
			time: draftParts.time
		};
		setDraft(parts);
		if (confirm) return;
		if (mode === "multiple") {
			commitParts(parts, { source: "calendar" });
			return;
		}
		if (!isComplete(parts)) return;
		commitParts(parts, { source: "calendar" });
		if (closeOnSelect && precision === null && !moved && (!openRange || isCompleteValue(date))) setOpenState(false);
	};
	/** Shows a preset's range in the calendar (its last month at the end when several months show). */
	const showPreset = (range) => {
		const p = range;
		if (p.start) setMonth(monthsBefore > 0 && p.end && system.monthStart(p.start) === system.monthStart(p.end) ? system.addMonths(p.start, -monthsBefore) : p.start);
	};
	/** A date-time picker's times for a preset: a range runs from midnight to the end of its last day; a single value keeps its time (midnight when none). */
	const presetTime = () => {
		if (precision === null) return draftParts.time;
		const withSeconds = precision === "second";
		const start = withSeconds ? "00:00:00" : "00:00";
		return isRange ? {
			start,
			end: precision === "hour" ? "23:00" : withSeconds ? "23:59:59" : "23:59"
		} : asTime(draftParts.time) ?? start;
	};
	/** The `{ start, end }` modes, whose value can carry a rolling preset id. */
	const rangeShaped = precision === null && (isRange || unit === "week");
	const presetParts = (preset) => {
		const range = preset.resolve(ctx);
		showPreset(range);
		const rolling = rollingPresets && rangeShaped && preset.rolling !== false;
		return {
			date: fitPreset(range),
			time: presetTime(),
			...rolling ? { preset: preset.id } : {}
		};
	};
	const presetBehavior = options.presetBehavior ?? (confirm ? "stay" : "accept");
	const applyPreset = (preset) => {
		commitParts(presetParts(preset), {
			source: "preset",
			preset: preset.id
		});
		setOpenState(false);
	};
	const activePreset = (draftParts.preset !== void 0 ? presets.find((p) => p.id === draftParts.preset) : presets.find((p) => sameCalendarValue(fitPreset(p.resolve(ctx)), draft))) ?? null;
	const openRangeEnd = (end) => {
		const cur = asRange(draftParts.date);
		const parts = {
			date: end === "start" ? {
				start: null,
				end: cur.end ?? cur.start
			} : {
				start: cur.start ?? cur.end,
				end: null
			},
			time: draftParts.time
		};
		if (confirm) setDraft(parts);
		else commitParts(parts, { source: "calendar" });
	};
	const endTarget = {
		selection: "single",
		unit
	};
	const endText = (end) => {
		const day = asRange(value)[end];
		return day ? formatSelectionText(unit === "day" ? day : periodRangeOf(day, unit, weekStart), endTarget, {
			locale,
			weekStart,
			quarterLabel
		}) : "";
	};
	const commitParsedEnd = (end, outcome) => {
		const cur = asRange(value);
		const v = outcome?.value ?? null;
		const day = v === null || Array.isArray(v) ? null : typeof v === "string" ? v : asRange(v)[end];
		let next = end === "start" ? {
			start: day,
			end: cur.end
		} : {
			start: cur.start,
			end: day
		};
		if (next.start && next.end && next.end < next.start) next = end === "start" ? {
			start: day,
			end: null
		} : {
			start: null,
			end: day
		};
		const parts = {
			date: next,
			time: draftParts.time
		};
		if (outcome === null) {
			commitParts(parts, { source: "clear" });
			return;
		}
		const error = outcome.error ?? ruleError(parts);
		commitParts(parts, error ? {
			source: "parsed",
			error
		} : { source: "parsed" });
	};
	const timePanelFor = (end) => {
		const dr = asRange(draft);
		const tr = asTimeRange(draftParts.time);
		const date = !hasDate ? null : isRange ? end === "end" ? dr.end : dr.start : asSingle(draft);
		const own = isRange ? end === "end" ? tr.end : tr.start : asTime(draftParts.time);
		let lo = boundOf(minTime, date);
		let blocked;
		if (isRange && end === "end" && tr.start !== null) {
			if (mode === "time-range") blocked = (t) => timeRangeBlocked(tr.start, t);
			else if (dr.start !== null && dr.start === dr.end && (lo === void 0 || (seconds(lo) ?? 0) < (seconds(tr.start) ?? 0))) lo = tr.start;
		}
		const userBlocked = options.isTimeDisabled;
		const isTimeDisabled = userBlocked || blocked ? (t) => (userBlocked?.(t, date) ?? false) || (blocked?.(t) ?? false) : void 0;
		const pass = draftParts.occurrence?.[isRange && end === "end" ? "end" : "start"];
		return {
			value: own,
			date,
			min: lo,
			max: boundOf(maxTime, date),
			isTimeDisabled,
			onChange: (t, details) => pickTime(end, t, details),
			timeZone: zonedValue ? zone : void 0,
			occurrence: pass
		};
	};
	const pickTime = (end, time, details) => {
		let date = draftParts.date;
		if (details.today && hasDate) {
			if (!isRange) date = today;
			else {
				const dr = asRange(date);
				const key = end === "end" ? "end" : "start";
				if (dr[key] === null) date = {
					...dr,
					[key]: today
				};
			}
		}
		const key = isRange && end === "end" ? "end" : "start";
		const nextTime = isRange ? {
			...asTimeRange(draftParts.time),
			[key]: time
		} : time;
		const pass = details.occurrence === "earlier" || details.occurrence === "later" ? details.occurrence : void 0;
		const passes = {
			...draftParts.occurrence,
			[key]: pass
		};
		const parts = {
			date,
			time: nextTime,
			occurrence: passes
		};
		setDraft(parts);
		if (confirm || !isComplete(parts)) return;
		commitParts(parts, details.source === "preset" && details.preset ? {
			source: "preset",
			preset: details.preset
		} : { source: "time" });
		if (closeOnSelect && details.source !== "column" && end !== "start") setOpenState(false);
	};
	const minDays = lengthInDays(minIn, lengthUnit);
	const maxDays = lengthInDays(maxLength, lengthUnit);
	const base = {
		min,
		max,
		isDateDisabled: mode === "range" && (minDays !== void 0 || maxDays !== void 0) ? (iso) => {
			const own = isDateDisabled?.(iso) ?? false;
			return own === false ? lengthBlocked(r, iso, minDays, maxDays) : own;
		} : isDateDisabled,
		rules: options.rules,
		disablePast: options.disablePast,
		disableFuture: options.disableFuture,
		dayDataSource: dayData,
		locale,
		weekStartsOn: options.weekStartsOn,
		calendar: calendarId,
		weekNumbers: options.weekNumbers,
		numberOfMonths: visibleMonths,
		today,
		month,
		onMonthChange: setMonth,
		pageBehavior: options.pageBehavior,
		outsideDays: options.outsideDays,
		fixedWeeks: options.fixedWeeks,
		formatter: options.formatter,
		autoFocus: true,
		compareRange: compareDaysOf(draft) ?? void 0
	};
	const calendar = calendarMode === "single" ? {
		...base,
		mode: "single",
		value: asSingle(draft),
		onChange: onCalendarChange
	} : calendarMode === "multiple" ? {
		...base,
		mode: "multiple",
		value: asMultiple(draft),
		maxSelected: options.maxSelected,
		onChange: onCalendarChange
	} : isPeriodMode(calendarMode) ? {
		...base,
		mode: calendarMode,
		value: asRange(draft),
		onChange: onCalendarChange
	} : {
		...base,
		mode: "range",
		value: asRange(draft),
		onChange: onCalendarChange,
		allowDisabledInRange: options.allowsNonContiguousRanges ?? false
	};
	const dateError = (hasDate ? selectionError(value, unit, rules) : void 0) ?? zoneError(valueParts);
	const valueTimeError = timeError(valueParts);
	return {
		mode,
		unit,
		isRange,
		precision,
		hasDate,
		value,
		time: valueParts.time,
		publicValue: binding.publicValue(valueParts),
		draft,
		draftTime: draftParts.time,
		open,
		setOpen,
		confirm,
		weekStart,
		today,
		commit,
		commitParts,
		pick: (v) => {
			commitParts(binding.fromPublic(v), { source: "calendar" });
			setOpenState(false);
		},
		clear: () => commitParts(binding.empty, { source: "clear" }),
		clearDraft: () => confirm ? setDraft(binding.empty) : commitParts(binding.empty, { source: "clear" }),
		canApply,
		apply: () => {
			if (!canApply) return;
			commitParts(draftParts, { source: "calendar" });
			setOpenState(false);
		},
		cancel: () => setOpenState(false),
		tooShort,
		minLength: minIn,
		lengthUnit,
		openEnded: openRange,
		openRangeEnd,
		fields: options.fields ?? (input === "text" ? "one" : "split"),
		month,
		setMonth,
		presets,
		activePreset,
		pickPreset: (preset) => {
			if (presetBehavior === "accept") {
				applyPreset(preset);
				return;
			}
			const parts = presetParts(preset);
			if (confirm) setDraft(parts);
			else commitParts(parts, {
				source: "preset",
				preset: preset.id
			});
		},
		presetBehavior,
		compare: {
			available: compareAvailable,
			enabled: compareOn,
			kind: compareKind,
			setEnabled: (on) => changeCompare(on, compareKind),
			setKind: (kind) => changeCompare(compareOn, kind),
			range: compareDaysOf(value),
			draftRange: compareDaysOf(draft)
		},
		endText,
		parseEnd: (text) => parseSelection(text, endTarget, {
			today,
			locale,
			weekStart,
			words,
			naturalLanguage,
			...rules
		}),
		commitParsedEnd,
		applyPreset,
		commits,
		calendar,
		locale,
		calendarSystem: system,
		calendarLocale: calendarLocale(locale, calendarId),
		min,
		max,
		isDateDisabled: anyRule ? isBlocked : void 0,
		blockOf,
		selectionBlock,
		valueBlock: dateError === "disabled" ? selectionBlock(value) : null,
		dayData,
		disabled,
		readOnly,
		input,
		naturalLanguage,
		target,
		valueError: dateError ?? valueTimeError,
		timeErrorOnly: dateError === void 0 && valueTimeError !== void 0,
		text: valueText(),
		formatText,
		parse,
		commitParsed: (outcome) => {
			const parts = parsedParts(outcome);
			const error = outcome.error ?? zoneError(parts) ?? timeError(parts);
			commitParts(parts, error ? {
				source: "parsed",
				error
			} : { source: "parsed" });
		},
		commitTyped: (next) => commitChecked({
			date: next,
			time: draftParts.time
		}, "typed"),
		commitTypedParts: (next) => commitChecked(next, "typed"),
		pasteText: (text) => {
			const outcome = parse(text, { naturalLanguage: false });
			if (!outcome.ok) return false;
			const parts = parsedParts(outcome);
			const error = outcome.error ?? timeError(parts);
			commitParts(parts, error ? {
				source: "parsed",
				error
			} : { source: "parsed" });
			return true;
		},
		step: (delta) => commitChecked({
			date: hasDateValue && value !== null ? shiftSelection(value, unit, delta, weekStart) : todaySelection(target, today, weekStart),
			time: draftParts.time
		}, "typed"),
		selectToday: () => commitChecked({
			date: todaySelection(target, today, weekStart),
			time: draftParts.time
		}, "typed"),
		timePanel: options.timePanel ?? (precision === "second" ? "columns" : "list"),
		hourCycle: options.hourCycle,
		minuteStep: options.minuteStep,
		secondStep: options.secondStep,
		timePresets: options.timePresets ?? [],
		now: options.now ?? (zone === void 0 ? void 0 : nowInZone(zone, nowMs)),
		timePanelFor,
		pickTime,
		timeZone: zone,
		setTimeZone,
		zonePicker: options.zonePicker ?? false,
		valueKind: zonedValue ? frame.kind : "floating",
		secondaryTimeZone: options.secondaryTimeZone === void 0 ? void 0 : normalizeTimeZone(options.secondaryTimeZone),
		zoneDisplay: options.zoneDisplay ?? "short",
		timeZones: options.timeZones,
		instants: instantsOf(valueParts),
		draftInstants: instantsOf(draftParts)
	};
}
/** The wall time now in `zone`, `HH:mm:ss`. */
function nowInZone(zone, nowMs) {
	const w = wallClockAt(nowMs, zone);
	return toIsoTime({
		hour: w.hour,
		minute: w.minute,
		second: w.second
	}, true);
}
/**
* Parts holding wall times in `from` moved to `to`, keeping each complete
* end's instant (an end missing its day or time stays as it is: it has no
* instant yet). The one rule a display-zone switch follows.
*/
function rezoneParts(parts, from, to, frame, withSeconds) {
	const move = (date, time, pass) => {
		const epoch = wallToEpoch(date, time, from, frame.disambiguation === "reject" ? DEFAULT_DISAMBIGUATION : frame.disambiguation, pass);
		return typeof epoch === "number" ? wallPartsAt(epoch, to, withSeconds) : {
			date,
			time,
			...pass ? { pass } : {}
		};
	};
	const { date, time } = parts;
	if (typeof date === "string" || date === null) {
		if (typeof time !== "string") return parts;
		const w = move(date, time, parts.occurrence?.start);
		return {
			date: w.date,
			time: w.time,
			occurrence: w.pass ? { start: w.pass } : {}
		};
	}
	if (Array.isArray(date) || time === null || typeof time === "string") return parts;
	const r = asRange(date);
	const a = move(r.start, time.start, parts.occurrence?.start);
	const b = move(r.end, time.end, parts.occurrence?.end);
	return {
		date: {
			start: a.date,
			end: b.date
		},
		time: {
			start: a.time,
			end: b.time
		},
		occurrence: {
			...a.pass ? { start: a.pass } : {},
			...b.pass ? { end: b.pass } : {}
		}
	};
}
function useDatePicker(options) {
	return useAnyDatePicker(options);
}
/** The display zone, the binding and the picker in one call (what `useDatePicker` and the styled root run). */
function useAnyDatePicker(options) {
	const zone = useDisplayZone(options);
	return useDatePickerBinding(bindAnyDatePicker(options, zone.frame), {
		...options,
		onTimeZoneChange: zone.setZone
	});
}
//#endregion
export { ANCHOR_MONTHS, DATE_PICKER_FIELDS, DATE_PICKER_INPUTS, DATE_PICKER_MODES, DATE_PICKER_VALUE_KINDS, FLOATING_FRAME, PRESET_BEHAVIORS, TIME_MODES, ZONE_DISPLAYS, asTime, asTimeRange, bindAnyDatePicker, bindDatePicker, bindDateTimePicker, calendarModeOf, isCompleteValue, isTimeMode, rezoneParts, useAnyDatePicker, useDatePicker, useDatePickerBinding, useDisplayZone, wallPartsAt, wallToEpoch, weekIdOf };
