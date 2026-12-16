"use client";
import { dateFormatter } from "../core/intl.js";
import { formatIsoDate, toUtcDate, todayIso } from "../core/date.js";
import { SECONDS_PER_HOUR, formatIsoTime, formatTimeAt, parseIsoTime, timeRangeSeconds } from "../core/time.js";
import { COMPARE_KINDS, PRESETS_BY_MODE, rangeLengthIn } from "../core/range.js";
import { formatPeriodRange, periodEnd, periodRangeOf, periodStart } from "../core/period.js";
import { calendarMonthsFrom } from "../core/calendars.js";
import { acceptedFormats } from "../core/parse.js";
import { offsetMinutesAt } from "../core/zone.js";
import { formatOffset, zoneAbbreviation, zoneCity } from "../core/timezone.js";
import { isRtl } from "../dom/rtl.js";
import { useControllableState } from "../react/use-controllable-state.js";
import { asMultiple, asRange, asSingle, calendarBaseView } from "../react/use-calendar.js";
import { asTime, asTimeRange, bindAnyDatePicker, calendarModeOf, isCompleteValue, isTimeMode, useDatePickerBinding, useDisplayZone, wallPartsAt, weekIdOf } from "../react/use-date-picker.js";
import { PRESET_MESSAGE_KEYS, usePickersMessages } from "./messages.js";
import { BARE_SEGMENTS, FIELD_ICON_BUTTON, FIELD_SHELL } from "./parts.js";
import { Calendar } from "./calendar.js";
import { TimeZonePicker } from "./timezone-picker.js";
import { TimeColumns, TimeList } from "./time-panel.js";
import { DateSegments } from "./date-segments.js";
import { cloneElement, createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { HiddenInputs, RequiredProxy, useCurrentTime, useDefaultTimeZone, useFieldControl, useFieldRootContext } from "@kitora/primitives/react";
import { Button } from "@kitora/ui/button";
import { TruncatedText } from "@kitora/ui/truncate";
import { cn } from "@kitora/ui/utils";
import { interpolate } from "@kitora/i18n/core";
import { CalendarIcon, ChevronDown, ClockIcon, GlobeIcon, LockIcon, XIcon } from "lucide-react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { useRoving } from "@kitora/keyboard/roving";
import { EnsureOverlayUi, FieldSheet, Popover, useCoarsePointer, useFieldOverlaySurface } from "@kitora/overlay";
import { Switch } from "@kitora/ui/switch";
import { SegmentedControl } from "@kitora/ui/segmented-control";
//#region src/ui/date-picker.tsx
/** Shape of a field: date only. */
const DATE_SHAPE = {
	date: true,
	time: false
};
/** True when `value` breaks the bounds or lands on a blocked day. */
function dateOutOfBounds(value, min, max, isDateDisabled) {
	if (!value) return false;
	return min !== void 0 && value < min || max !== void 0 && value > max || (isDateDisabled?.(value) ?? false);
}
/** A typed-segment date input: locale order, ↑/↓ to step, digits to type. No popover. */
function DateInput({ value: controlled, defaultValue = null, onChange, min, max, isDateDisabled, locale, disabled, readOnly, invalid, name, className, id, end, today, onPasteText, ...aria }) {
	const [value, setValue] = useControllableState({
		value: controlled,
		defaultValue,
		onChange
	});
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(DateSegments, {
		shape: DATE_SHAPE,
		date: value,
		time: null,
		onValue: (v) => setValue(v.date),
		locale,
		disabled,
		readOnly,
		invalid: invalid || dateOutOfBounds(value, min, max, isDateDisabled),
		"aria-label": aria["aria-label"] ?? "Date",
		"aria-describedby": aria["aria-describedby"],
		id,
		className,
		end,
		today,
		onPasteText
	}), name ? /* @__PURE__ */ jsx("input", {
		type: "hidden",
		name,
		value: value ?? ""
	}) : null] });
}
/** Where the picker's panel opens: `auto` picks `sheet` or `popover` by the viewport and the pointer. */
const DATE_PICKER_SURFACES = [
	"auto",
	"popover",
	"sheet",
	"inline"
];
/** Months the sheet's vertical scroller shows first, and adds each time it is scrolled to its end: half a year per thumb flick. */
const SHEET_MONTHS = 6;
/** The most months the scroller grows to (it keeps the page light; the arrow keys still page past it). */
const SHEET_MAX_MONTHS = 36;
const DatePickerContext = /* @__PURE__ */ createContext(null);
/** The nearest `DatePicker.Root`'s state; throws outside one so a misplaced part fails loudly. */
function useDatePickerContext() {
	const ctx = useContext(DatePickerContext);
	if (!ctx) throw new Error("DatePicker parts must sit inside <DatePicker.Root>");
	return ctx;
}
/** The picker state and field options from root props (shared by `DatePicker.Root` and the preset). */
function useRootValue(props) {
	const msg = usePickersMessages();
	const zone = useDisplayZone(props);
	const preference = props.surface ?? "auto";
	const modal = useFieldOverlaySurface(preference === "inline" ? "popover" : preference);
	const coarse = useCoarsePointer();
	const surface = preference === "inline" ? "inline" : modal;
	const sheet = surface === "sheet";
	const mode = props.mode ?? "single";
	const scroller = sheet && !isTimeMode(mode) && calendarBaseView(calendarModeOf(mode)) === "days";
	const step = Math.max(1, props.sheetMonths ?? 6);
	const [grown, setGrown] = useState(0);
	const sheetCount = Math.min(36, step + grown);
	const fieldContext = useFieldRootContext();
	const picker = useDatePickerBinding(bindAnyDatePicker(props, zone.frame), {
		...props,
		disabled: props.disabled || Boolean(fieldContext.disabled),
		numberOfMonths: scroller ? sheetCount : props.numberOfMonths,
		anchorMonth: scroller ? "first" : props.anchorMonth,
		fixedWeeks: scroller ? false : props.fixedWeeks,
		trimMonthsToMax: scroller || props.trimMonthsToMax,
		confirm: props.confirm ?? sheet,
		open: surface === "inline" ? true : props.open,
		onTimeZoneChange: zone.setZone,
		words: props.words ?? msg,
		quarterLabel: props.quarterLabel ?? msg.quarterLong
	});
	const { "aria-label": label, "aria-describedby": describedBy, id, name, startName, endName, required, invalid, form, placeholder, side, align } = props;
	const binding = useFieldControl({
		id,
		value: picker.publicValue,
		name,
		invalid
	});
	const instance = useId();
	const fieldDescribedBy = [describedBy, binding.describedBy].filter(Boolean).join(" ") || void 0;
	const moreMonths = scroller && sheetCount < 36 ? () => setGrown((g) => g + step) : void 0;
	return {
		picker,
		field: {
			"aria-label": label,
			"aria-describedby": fieldDescribedBy,
			id: binding.inField ? binding.id : id,
			labelId: binding.labelId,
			instance,
			name: binding.name,
			startName,
			endName,
			required,
			invalid: binding.invalid || void 0,
			form,
			placeholder,
			side,
			align,
			surface: preference
		},
		surface,
		coarse,
		touchField: sheet && coarse,
		moreMonths
	};
}
function DatePickerRoot(props) {
	const value = useRootValue(props);
	return /* @__PURE__ */ jsx(DatePickerContext.Provider, {
		value,
		children: props.children
	});
}
/** True when the committed value holds anything (a day, a list entry, a range end, a time). */
function hasValue(picker) {
	const t = picker.time;
	if (t !== null && (typeof t === "string" || t.start !== null || t.end !== null)) return true;
	const v = picker.value;
	if (v === null) return false;
	if (typeof v === "string") return true;
	if (Array.isArray(v)) return v.length > 0;
	const r = asRange(v);
	return r.start !== null || r.end !== null;
}
/** The locale a displayed date is formatted in: the picker's with its calendar pinned (Persian dates under `calendar="persian"`, Gregorian ones in fa-IR otherwise). */
const displayLocale = (picker) => "calendarLocale" in picker ? picker.calendarLocale : picker.locale;
/** A date and an optional time as one string ("Nov 11, 2026, 2:30 PM"). */
function formatDateAndTime(date, time, picker) {
	const t = picker.precision && time ? parseIsoTime(time) : null;
	if (!date) return t && time && picker.precision ? formatTimeAt(time, picker.precision, picker.locale, picker.hourCycle) : "";
	if (!t || !picker.precision) return formatIsoDate(date, displayLocale(picker));
	const d = toUtcDate(date);
	d.setUTCHours(t.hour, t.minute, t.second);
	const opts = {
		dateStyle: "medium",
		timeStyle: picker.precision === "second" ? "medium" : "short",
		timeZone: "UTC"
	};
	if (picker.hourCycle !== void 0) opts.hour12 = picker.hourCycle === 12;
	return dateFormatter(displayLocale(picker), opts).format(d);
}
/**
* A value for display: a date, a list, a range, or a week, month, quarter or
* year (and their ranges); with `time` (a date-time or time picker's time
* half) the times too ("Nov 11, 2026, 2:30 PM", "9:00 AM – 5:00 PM").
*/
function formatPickerValue(picker, value, msg, time = null) {
	if (picker.precision && (time !== null || picker.mode === "time" || picker.mode === "time-range")) {
		if (picker.mode === "single" || picker.mode === "time") return formatDateAndTime(asSingle(value), asTime(time), picker);
		const r = asRange(value);
		const t = asTimeRange(time);
		const start = formatDateAndTime(r.start, t.start, picker);
		const end = formatDateAndTime(r.end, t.end, picker);
		return start || end ? `${start} – ${end}` : "";
	}
	if (picker.mode === "single") {
		const day = asSingle(value);
		return day ? formatIsoDate(day, displayLocale(picker)) : "";
	}
	if (picker.mode === "multiple") return asMultiple(value).map((d) => formatIsoDate(d, displayLocale(picker))).join(", ");
	const r = asRange(value);
	const one = (iso) => formatPeriodRange({
		start: periodStart(iso, picker.unit, picker.weekStart),
		end: periodEnd(iso, picker.unit, picker.weekStart)
	}, picker.unit, displayLocale(picker), msg.quarterLong);
	if (picker.openEnded && r.start !== null && r.end === null && msg.openFrom) return interpolate(msg.openFrom, { date: one(r.start) });
	if (picker.openEnded && r.start === null && r.end !== null && msg.openUntil) return interpolate(msg.openUntil, { date: one(r.end) });
	const text = formatPeriodRange(r, picker.unit, displayLocale(picker), msg.quarterLong);
	const week = picker.unit === "week" ? weekIdOf(value, picker.weekStart) : void 0;
	return week ? `${text} · ${week}` : text;
}
/** A range's two fields: side by side (`split`), or inside one field shell (`one`, the segments drawn bare). */
const rangeGroupClass = (one) => one ? cn(FIELD_SHELL, "flex-wrap data-[invalid]:border-destructive") : "inline-flex flex-wrap items-center gap-1";
/** The catalog's "Pick a …" for an empty field, by mode. */
function placeholderFor(picker, msg) {
	if (picker.mode === "multiple") return msg.pickDates;
	if (picker.mode === "time") return msg.pickTime;
	if (picker.mode === "time-range") return msg.timeRange;
	if (picker.isRange) return msg.pickRange;
	return {
		day: msg.chooseDate,
		week: msg.pickWeek,
		month: msg.pickMonth,
		quarter: msg.pickQuarter,
		year: msg.pickYear
	}[picker.unit];
}
const isDayList = (v) => Array.isArray(v);
/** True when the public value is whole enough for `required`: a day, a time, a list entry, or a range with both ends (one is enough when `openEnded`). */
function isFilled(v, openEnded) {
	if (v === null) return false;
	if (typeof v === "string") return v !== "";
	if (isDayList(v)) return v.length > 0;
	return openEnded ? v.start !== null || v.end !== null : v.start !== null && v.end !== null;
}
/** Where a refused `required` field moves focus: the first control of the field (or the inline panel) around the stand-in. */
const REQUIRED_HOLDERS = "[data-slot=\"date-segments\"], [data-slot=\"date-picker-field\"], [data-slot=\"date-range-picker\"], [data-slot=\"date-picker-text-field\"], [data-slot=\"date-picker-text-fields\"], [data-slot=\"date-picker-inline\"]";
const REQUIRED_TARGET = "button, input:not([aria-hidden]), [role=\"spinbutton\"], [tabindex=\"0\"]";
/**
* `required`'s stand-in for constraint validation (a hidden input is never
* validated): an invisible, unnamed text input, empty until the value is
* filled. When the form refuses to submit, focus moves to the field.
*/
function DatePickerRequiredProxy() {
	const { picker, field } = useDatePickerContext();
	return /* @__PURE__ */ jsx(RequiredProxy, {
		required: field.required,
		filled: isFilled(picker.publicValue, picker.openEnded),
		focusTarget: (proxy) => proxy.closest(REQUIRED_HOLDERS)?.querySelector(REQUIRED_TARGET) ?? (field.labelId !== void 0 && field.id ? proxy.ownerDocument.getElementById(field.id) : null) ?? (field.instance ? proxy.ownerDocument.querySelector(`[data-date-picker-trigger="${field.instance}"]`) : null),
		form: field.form,
		"data-slot": "date-picker-required"
	});
}
/** The hidden inputs that post the value with a form, and `required`'s validity stand-in (the primitives' `HiddenInputs` and `RequiredProxy`). */
function DatePickerHiddenInputs() {
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(PostedInputs, {}), /* @__PURE__ */ jsx(DatePickerRequiredProxy, {})] });
}
function PostedInputs() {
	const { picker, field } = useDatePickerContext();
	const v = picker.publicValue;
	if (!field.name && !field.startName && !field.endName) return null;
	const { form } = field;
	const disabled = picker.disabled;
	if (v === null || typeof v === "string") return /* @__PURE__ */ jsx(HiddenInputs, {
		name: field.name,
		value: v,
		form,
		disabled
	});
	if (isDayList(v)) return /* @__PURE__ */ jsx(HiddenInputs, {
		name: field.name,
		value: v.join(","),
		form,
		disabled
	});
	const start = v.start ?? "";
	const end = v.end ?? "";
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsx(HiddenInputs, {
			name: field.startName,
			value: start,
			form,
			disabled
		}),
		/* @__PURE__ */ jsx(HiddenInputs, {
			name: field.endName,
			value: end,
			form,
			disabled
		}),
		!field.startName && !field.endName ? /* @__PURE__ */ jsx(HiddenInputs, {
			name: field.name,
			value: start || end ? `${start}/${end}` : "",
			form,
			disabled
		}) : null
	] });
}
/**
* The field. With `input="text"` it is the `.TextField`. Otherwise segments: a
* day in one field, a day range in two (start and end, each bounding the
* other), a week, month, quarter or year in one period field (`2026-W46`,
* `11/2026`, `Q4 2026`, `2026`) and their ranges in two; a list of days
* (`multiple`) shows its value read-only. Typed changes commit with source
* `typed` (and `details.error` when they break a rule); a paste commits with
* source `parsed`, and a range pasted into either field fills both ends.
*/
function DatePickerField({ className, end }) {
	const { picker, field, touchField } = useDatePickerContext();
	const msg = usePickersMessages();
	const { unit, weekStart } = picker;
	const quarterLabel = msg.quarterLong;
	const shape = useMemo(() => ({
		date: true,
		time: false,
		unit,
		weekStart,
		quarterLabel
	}), [
		unit,
		weekStart,
		quarterLabel
	]);
	if (touchField) return /* @__PURE__ */ jsx(TouchField, {
		className,
		end
	});
	if (picker.input === "text") return picker.isRange && picker.fields === "split" && picker.precision === null ? /* @__PURE__ */ jsx(SplitTextFields, {
		className,
		end
	}) : /* @__PURE__ */ jsx(DatePickerTextField, {
		className,
		end
	});
	if (picker.precision !== null) return /* @__PURE__ */ jsx(TimedField, {
		className,
		end
	});
	const invalid = field.invalid || picker.valueError !== void 0;
	if (picker.mode === "single") {
		const day = asSingle(picker.value);
		return /* @__PURE__ */ jsx(DateInput, {
			value: day,
			onChange: (v) => picker.commitTyped(v),
			min: picker.min,
			max: picker.max,
			isDateDisabled: picker.isDateDisabled,
			locale: picker.locale,
			disabled: picker.disabled,
			readOnly: picker.readOnly,
			invalid: field.invalid,
			"aria-label": field["aria-label"],
			"aria-describedby": field["aria-describedby"],
			id: field.id,
			name: field.name,
			className,
			end: /* @__PURE__ */ jsxs(Fragment$1, { children: [end, /* @__PURE__ */ jsx(DatePickerRequiredProxy, {})] }),
			today: picker.today,
			onPasteText: picker.pasteText
		});
	}
	if (picker.mode === "range") {
		const r = asRange(picker.value);
		const label = field["aria-label"] ?? msg.dateRange;
		const one = picker.fields === "one";
		const bare = one ? BARE_SEGMENTS : void 0;
		return /* @__PURE__ */ jsxs("div", {
			className: cn(rangeGroupClass(one), className),
			role: "group",
			"data-slot": "date-range-picker",
			"data-fields": picker.fields,
			"data-invalid": one && invalid || void 0,
			"aria-label": label,
			"aria-describedby": field["aria-describedby"],
			children: [
				/* @__PURE__ */ jsx(DateInput, {
					value: r.start,
					onChange: (start) => picker.commitTyped({
						start,
						end: r.end && start && r.end < start ? null : r.end
					}),
					min: picker.min,
					max: r.end ?? picker.max,
					locale: picker.locale,
					disabled: picker.disabled,
					readOnly: picker.readOnly,
					invalid: field.invalid,
					id: field.id,
					"aria-label": interpolate(msg.rangeStartField, { label }),
					today: picker.today,
					onPasteText: picker.pasteText,
					className: bare
				}),
				/* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: "text-muted-foreground",
					children: "–"
				}),
				/* @__PURE__ */ jsx(DateInput, {
					value: r.end,
					onChange: (e) => picker.commitTyped({
						start: r.start,
						end: e
					}),
					min: r.start ?? picker.min,
					max: picker.max,
					locale: picker.locale,
					disabled: picker.disabled,
					readOnly: picker.readOnly,
					invalid: field.invalid,
					"aria-label": interpolate(msg.rangeEndField, { label }),
					end: one ? void 0 : end,
					today: picker.today,
					onPasteText: picker.pasteText,
					className: bare
				}),
				one ? end : null,
				/* @__PURE__ */ jsx(DatePickerHiddenInputs, {})
			]
		});
	}
	const text = formatPickerValue(picker, picker.value, msg);
	if (picker.mode !== "multiple") return /* @__PURE__ */ jsx(PeriodField, {
		shape,
		invalid,
		text,
		className,
		end
	});
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		id: field.id,
		"aria-label": field["aria-label"],
		"aria-describedby": field["aria-describedby"],
		"data-invalid": invalid || void 0,
		"data-slot": "date-picker-field",
		"data-mode": picker.mode,
		"data-disabled": picker.disabled || void 0,
		className: cn(FIELD_SHELL, "min-w-36 data-[invalid]:border-destructive", className),
		children: [
			/* @__PURE__ */ jsx(TruncatedText, {
				"data-slot": "date-picker-value",
				className: cn("flex-1", !text && "text-muted-foreground"),
				children: text || (field.placeholder ?? placeholderFor(picker, msg))
			}),
			end,
			/* @__PURE__ */ jsx(DatePickerHiddenInputs, {})
		]
	});
}
/** The touch field's height: a 44 px target. */
const TOUCH_FIELD = "h-11 text-[15px]";
/**
* The field in a sheet under a touch pointer: read-only, so
* no on-screen keyboard pops up over the page, showing the value (with its
* time) or the placeholder. A tap opens the sheet, where the value is picked;
* its name says the label and the value. Posts like every field.
*/
function TouchField({ className, end }) {
	const { picker, field } = useDatePickerContext();
	const msg = usePickersMessages();
	const text = formatPickerValue(picker, picker.value, msg, picker.time);
	const shown = text || (field.placeholder ?? placeholderFor(picker, msg));
	const invalid = field.invalid || picker.valueError !== void 0;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-field",
		"data-touch": "",
		"data-mode": picker.mode,
		"data-invalid": invalid || void 0,
		"data-disabled": picker.disabled || void 0,
		className: cn(FIELD_SHELL, TOUCH_FIELD, "min-w-44 data-[invalid]:border-destructive", className),
		children: [
			/* @__PURE__ */ jsxs("button", {
				type: "button",
				id: field.id,
				"data-slot": "date-picker-touch-field",
				"aria-haspopup": "dialog",
				"aria-expanded": picker.open,
				"aria-label": interpolate(msg.touchField, {
					label: field["aria-label"] ?? placeholderFor(picker, msg),
					value: shown
				}),
				"aria-describedby": field["aria-describedby"],
				disabled: picker.disabled || picker.readOnly,
				onClick: () => picker.setOpen(true),
				className: "flex h-full min-w-0 flex-1 items-center gap-2 text-start outline-none",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					className: cn("flex-1", !text && "text-muted-foreground"),
					children: shown
				}), picker.hasDate ? /* @__PURE__ */ jsx(CalendarIcon, {
					size: 16,
					"aria-hidden": true,
					className: "shrink-0 text-muted-foreground"
				}) : /* @__PURE__ */ jsx(ClockIcon, {
					size: 16,
					"aria-hidden": true,
					className: "shrink-0 text-muted-foreground"
				})]
			}),
			end,
			/* @__PURE__ */ jsx(DatePickerHiddenInputs, {})
		]
	});
}
/**
* The field of a value with a time: date-time segments (`single` and `range`
* at a time granularity) or time segments (`time`, `time-range`), one field or
* a start and an end. A segment field holds its value only once every segment
* is filled, so each typed change commits both halves (source `typed`, with
* `details.error` when a time or date rule is broken).
*/
function TimedField({ className, end }) {
	const { picker, field } = useDatePickerContext();
	const msg = usePickersMessages();
	const { precision, hasDate, hourCycle } = picker;
	const hour12 = hourCycle === void 0 ? void 0 : hourCycle === 12;
	const shape = useMemo(() => ({
		date: hasDate,
		time: true,
		precision: precision ?? "minute",
		hour12
	}), [
		hasDate,
		precision,
		hour12
	]);
	const invalid = field.invalid || picker.valueError !== void 0;
	const zoneBadge = /* @__PURE__ */ jsx(ZoneBadge, {});
	const segments = (props) => /* @__PURE__ */ jsx(DateSegments, {
		shape,
		date: props.date,
		time: props.time,
		onValue: (v) => props.onValue(v.date, v.time),
		locale: picker.locale,
		disabled: picker.disabled,
		readOnly: picker.readOnly,
		invalid,
		"aria-label": props.label,
		"aria-describedby": props.describedBy,
		id: props.id,
		today: picker.today,
		onPasteText: hasDate ? picker.pasteText : void 0,
		end: props.end,
		className: props.bare ? BARE_SEGMENTS : void 0
	});
	if (!picker.isRange) {
		const label = field["aria-label"] ?? (hasDate ? msg.dateTime : msg.time);
		return /* @__PURE__ */ jsx("div", {
			className: cn("inline-flex items-center", className),
			"data-slot": "date-picker-field",
			"data-mode": picker.mode,
			"data-granularity": precision,
			children: segments({
				date: asSingle(picker.value),
				time: asTime(picker.time),
				onValue: (date, time) => picker.commitTypedParts({
					date: hasDate ? date : null,
					time
				}),
				label,
				id: field.id,
				describedBy: field["aria-describedby"],
				end: /* @__PURE__ */ jsxs(Fragment$1, { children: [
					zoneBadge,
					end,
					/* @__PURE__ */ jsx(DatePickerHiddenInputs, {})
				] })
			})
		});
	}
	const r = asRange(picker.value);
	const t = asTimeRange(picker.time);
	const label = field["aria-label"] ?? (hasDate ? msg.dateTimeRange : msg.timeRange);
	const one = picker.fields === "one";
	return /* @__PURE__ */ jsxs("div", {
		className: cn(rangeGroupClass(one), className),
		role: "group",
		"data-slot": "date-picker-field",
		"data-mode": picker.mode,
		"data-granularity": precision,
		"data-fields": picker.fields,
		"data-invalid": one && invalid || void 0,
		"aria-label": label,
		"aria-describedby": field["aria-describedby"],
		children: [
			segments({
				date: r.start,
				time: t.start,
				onValue: (date, time) => picker.commitTypedParts({
					date: hasDate ? {
						start: date,
						end: r.end
					} : null,
					time: {
						start: time,
						end: t.end
					}
				}),
				label: interpolate(msg.rangeStartField, { label }),
				id: field.id,
				bare: one
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "text-muted-foreground",
				children: "–"
			}),
			segments({
				date: r.end,
				time: t.end,
				onValue: (date, time) => picker.commitTypedParts({
					date: hasDate ? {
						start: r.start,
						end: date
					} : null,
					time: {
						start: t.start,
						end: time
					}
				}),
				label: interpolate(msg.rangeEndField, { label }),
				bare: one,
				end: one ? void 0 : /* @__PURE__ */ jsxs(Fragment$1, { children: [zoneBadge, end] })
			}),
			one ? /* @__PURE__ */ jsxs(Fragment$1, { children: [zoneBadge, end] }) : null,
			/* @__PURE__ */ jsx(DatePickerHiddenInputs, {})
		]
	});
}
/** The display zone at an instant as the field shows it: its short name ("EST", "GMT+5:30") or its offset ("UTC-05:00"). */
function zoneText(zone, epochMs, display, locale) {
	return display === "offset" ? formatOffset(offsetMinutesAt(epochMs, zone)) : zoneAbbreviation(zone, epochMs, locale) || formatOffset(offsetMinutesAt(epochMs, zone));
}
/**
* The zone beside a date-time or time in the field ("EST", or "UTC-05:00"
* with `zoneDisplay="offset"`), read at the value's instant (DST changes the
* name) or now while empty. The visible text is short; screen readers hear
* "Time zone: New York (EST)". Nothing without a zone or with `zoneDisplay="none"`.
*/
function ZoneBadge() {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	const zone = picker.timeZone;
	const nowMs = useCurrentTime();
	if (zone === void 0 || picker.zoneDisplay === "none" || picker.precision === null) return null;
	const text = zoneText(zone, picker.instants.start ?? nowMs, picker.zoneDisplay, picker.locale);
	return /* @__PURE__ */ jsxs("span", {
		"data-slot": "date-picker-zone",
		"data-zone": zone,
		className: "shrink-0 px-1 text-[12px] whitespace-nowrap text-muted-foreground tabular-nums",
		children: [/* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			children: text
		}), /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: interpolate(msg.timeZoneInField, { zone: `${zoneCity(zone)} (${text})` })
		})]
	});
}
/**
* A week, month, quarter or year typed in segments, or a range of them in two
* (the end bounded by the start). The value in words is the fields'
* description (read by screen readers), and a week field also shows its days,
* since a week number alone says little.
*/
function PeriodField({ shape, invalid, text, className, end }) {
	const { picker, field } = useDatePickerContext();
	const msg = usePickersMessages();
	const describedId = useId();
	const r = asRange(picker.value);
	const { unit, weekStart } = picker;
	const describedBy = [field["aria-describedby"], describedId].filter(Boolean).join(" ");
	const days = unit === "week" && r.start ? formatPeriodRange(r, "day", picker.calendarLocale) : "";
	const segments = (props) => /* @__PURE__ */ jsx(DateSegments, {
		shape,
		date: props.date,
		time: null,
		onValue: (v) => props.onValue(v.date),
		locale: picker.locale,
		disabled: picker.disabled,
		readOnly: picker.readOnly,
		invalid: props.fieldInvalid,
		"aria-label": props.label,
		"aria-describedby": describedBy,
		id: props.id,
		today: picker.today,
		onPasteText: picker.pasteText,
		end: props.end,
		className: props.bare ? BARE_SEGMENTS : void 0
	});
	const description = /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsx("span", {
			id: describedId,
			"data-slot": "date-picker-value",
			className: "sr-only",
			children: text
		}),
		days ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			"data-slot": "date-picker-days",
			className: "px-1 text-[12px] whitespace-nowrap text-muted-foreground tabular-nums",
			children: days
		}) : null,
		/* @__PURE__ */ jsx(DatePickerHiddenInputs, {})
	] });
	if (!picker.isRange) return /* @__PURE__ */ jsx("div", {
		className: cn("inline-flex items-center", className),
		"data-slot": "date-picker-field",
		"data-mode": picker.mode,
		children: segments({
			date: r.start,
			onValue: (d) => picker.commitTyped(d ? periodRangeOf(d, unit, weekStart) : {
				start: null,
				end: null
			}),
			label: field["aria-label"] ?? placeholderFor(picker, msg),
			id: field.id,
			fieldInvalid: invalid,
			end: /* @__PURE__ */ jsxs(Fragment$1, { children: [description, end] })
		})
	});
	const label = field["aria-label"] ?? msg.pickRange;
	const endStart = r.end ? periodStart(r.end, unit, weekStart) : null;
	const backwards = r.start !== null && endStart !== null && endStart < r.start;
	const one = picker.fields === "one";
	return /* @__PURE__ */ jsxs("div", {
		className: cn(rangeGroupClass(one), className),
		role: "group",
		"data-slot": "date-picker-field",
		"data-mode": picker.mode,
		"data-fields": picker.fields,
		"data-invalid": one && (invalid || backwards) || void 0,
		"aria-label": label,
		children: [
			segments({
				date: r.start,
				onValue: (d) => picker.commitTyped({
					start: d,
					end: r.end && d && r.end < d ? null : r.end
				}),
				label: interpolate(msg.rangeStartField, { label }),
				id: field.id,
				fieldInvalid: invalid,
				bare: one
			}),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "text-muted-foreground",
				children: "–"
			}),
			segments({
				date: endStart,
				onValue: (d) => picker.commitTyped({
					start: r.start,
					end: d ? periodEnd(d, unit, weekStart) : null
				}),
				label: interpolate(msg.rangeEndField, { label }),
				end: one ? void 0 : end,
				fieldInvalid: invalid || backwards,
				bare: one
			}),
			one ? end : null,
			description
		]
	});
}
/** A `seen` value no committed text equals, so the next render copies the committed text into the field. */
const RESYNC = "\0";
/** Keys that step the value when the text is unedited (+ / − a day or a period, like the segments' keys; ↑ / ↓ too). */
const TEXT_STEP_KEYS = {
	"+": 1,
	"-": -1,
	"−": -1,
	ArrowUp: 1,
	ArrowDown: -1
};
/**
* Free typing (`input="text"`): the locale's formats, ISO strings and, unless
* `naturalLanguage` is false, the grammar of `core/parse.ts` ("next fri", "in 2
* weeks", "last 30 days", "q3"). The line under the field always shows what the
* text means before Enter or leaving the field commits it (source `parsed`);
* Escape restores the committed value. A text that is not a value for this
* picker keeps the committed value and shows why (`invalid`, `incomplete`,
* `wrong-kind`); one that breaks a rule commits and says which. While the text
* is unedited, + / − (and ↑ / ↓) step a day or a period; T is typed, and a lone
* "t" reads as today.
*/
function DatePickerTextField({ className, end, part }) {
	const { picker, field } = useDatePickerContext();
	const msg = usePickersMessages();
	const previewId = useId();
	const committed = part ? picker.endText(part) : picker.text;
	const parseText = (t) => {
		if (part) return picker.parseEnd(t);
		const result = picker.parse(t);
		return result.ok && picker.precision !== null && result.time === void 0 && asTime(picker.time) === null ? {
			ok: false,
			error: "incomplete"
		} : result;
	};
	const commitOutcome = (result) => {
		if (part) picker.commitParsedEnd(part, result);
		else if (result) picker.commitParsed(result);
		else picker.clear();
	};
	const [text, setText] = useState(committed);
	const [editing, setEditing] = useState(false);
	const [focused, setFocused] = useState(false);
	/** The error of the last refused commit, shown until the text changes. */
	const [refused, setRefused] = useState(null);
	const [seen, setSeen] = useState(committed);
	if (seen !== committed) {
		setSeen(committed);
		if (!editing) setText(committed);
	}
	const outcome = editing && text.trim() !== "" ? parseText(text) : null;
	/** Ends editing; the next render shows the committed value (a controlled host that refused the change keeps its own). */
	const settle = () => {
		setEditing(false);
		setRefused(null);
		setSeen(RESYNC);
	};
	const commitText = () => {
		if (!editing) return;
		if (text.trim() === "") {
			commitOutcome(null);
			settle();
			return;
		}
		const result = parseText(text);
		if (!result.ok) {
			setRefused(result.error);
			return;
		}
		commitOutcome(result);
		settle();
	};
	const onKeyDown = (e) => {
		if (picker.disabled || picker.readOnly) return;
		if (e.key === "Enter" && editing) {
			e.preventDefault();
			commitText();
		} else if (e.key === "Escape" && editing) {
			e.preventDefault();
			e.stopPropagation();
			settle();
		} else if (!editing && !e.altKey && !e.ctrlKey && !e.metaKey && TEXT_STEP_KEYS[e.key] !== void 0) {
			e.preventDefault();
			picker.step(TEXT_STEP_KEYS[e.key] ?? 0);
		}
	};
	const errorText = (code, block = null) => fieldErrorMessage(code, picker, msg, block);
	const hint = () => {
		const at = picker.precision === null || part ? "" : ` ${formatIsoTime(picker.precision === "second" ? "12:00:00" : "12:00", picker.locale, {
			seconds: picker.precision === "second",
			hour12: picker.hourCycle === void 0 ? void 0 : picker.hourCycle === 12
		})}`;
		const formats = acceptedFormats(part ? {
			selection: "single",
			unit: picker.unit
		} : picker.target, {
			today: picker.today,
			locale: picker.locale,
			weekStart: picker.weekStart,
			quarterLabel: msg.quarterLong
		}).map((f) => `${f.example}${at}`);
		const natural = picker.naturalLanguage ? naturalExamples(picker, msg, part !== void 0) : "";
		return interpolate(msg.formatsHint, { formats: [...formats, natural].filter(Boolean).join(", ") });
	};
	let preview = "";
	let previewError;
	if (refused) {
		preview = errorText(refused);
		previewError = refused;
	} else if (outcome?.ok) {
		const value = part ? formatEndValue(picker, outcome.value, msg) : formatPickerValue(picker, outcome.value, msg, picker.precision === null ? null : outcome.time ?? picker.time);
		preview = interpolate(msg.parsedPreview, { value }) + (outcome.error ? ` · ${errorText(outcome.error, picker.selectionBlock(outcome.value))}` : "");
	} else if (outcome && outcome.error !== "invalid") preview = errorText(outcome.error);
	else if (focused) preview = hint();
	else if (picker.valueError) {
		preview = errorText(picker.valueError, picker.valueBlock);
		previewError = picker.valueError;
	}
	const invalid = field.invalid || refused !== null || picker.valueError !== void 0;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-text-field",
		className: cn("inline-flex min-w-0 flex-col gap-0.5", className),
		children: [
			/* @__PURE__ */ jsxs("div", {
				"data-invalid": invalid || void 0,
				"data-disabled": picker.disabled || void 0,
				className: cn(FIELD_SHELL, "min-w-48 data-[invalid]:border-destructive"),
				children: [/* @__PURE__ */ jsx("input", {
					type: "text",
					id: part === "end" ? void 0 : field.id,
					value: text,
					disabled: picker.disabled,
					readOnly: picker.readOnly,
					"aria-label": part ? interpolate(part === "start" ? msg.rangeStartField : msg.rangeEndField, { label: field["aria-label"] ?? msg.dateRange }) : field["aria-label"] ?? placeholderFor(picker, msg),
					"aria-describedby": [field["aria-describedby"], previewId].filter(Boolean).join(" "),
					"aria-invalid": invalid || void 0,
					"aria-required": field.required || void 0,
					placeholder: part ? void 0 : field.placeholder ?? placeholderFor(picker, msg),
					autoComplete: "off",
					spellCheck: false,
					"data-slot": "date-picker-input",
					onChange: (e) => {
						setText(e.target.value);
						setEditing(e.target.value !== committed);
						setRefused(null);
					},
					onKeyDown,
					onFocus: () => setFocused(true),
					onBlur: () => {
						setFocused(false);
						commitText();
					},
					className: "h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
				}), end]
			}),
			/* @__PURE__ */ jsx("div", {
				className: "relative h-4 w-0 min-w-full",
				children: /* @__PURE__ */ jsx("p", {
					id: previewId,
					"aria-live": "polite",
					"data-slot": "date-picker-preview",
					"data-error": previewError,
					className: "pointer-events-none absolute inset-x-0 top-0 z-10 rounded-sm bg-popover/95 text-[12px] leading-4 text-muted-foreground empty:bg-transparent data-[error]:text-destructive",
					children: preview
				})
			}),
			part ? null : /* @__PURE__ */ jsx(DatePickerHiddenInputs, {})
		]
	});
}
/** A split range's two text fields (`fields="split"` with `input="text"`): a start and an end, each one day or period. */
function SplitTextFields({ className, end }) {
	const { field } = useDatePickerContext();
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": field["aria-label"] ?? msg.dateRange,
		"aria-describedby": field["aria-describedby"],
		"data-slot": "date-picker-text-fields",
		className: cn("inline-flex flex-wrap items-start gap-1", className),
		children: [
			/* @__PURE__ */ jsx(DatePickerTextField, { part: "start" }),
			/* @__PURE__ */ jsx("span", {
				"aria-hidden": true,
				className: "leading-7 text-muted-foreground",
				children: "–"
			}),
			/* @__PURE__ */ jsx(DatePickerTextField, {
				part: "end",
				end
			}),
			/* @__PURE__ */ jsx(DatePickerHiddenInputs, {})
		]
	});
}
/** One end's parse (a day, or a period as its day range) in words, for a split field's preview. */
function formatEndValue(picker, value, msg) {
	if (typeof value === "string") return formatIsoDate(value, picker.calendarLocale);
	if (Array.isArray(value)) return "";
	return formatPeriodRange(asRange(value), picker.unit, picker.calendarLocale, msg.quarterLong);
}
/** The catalog's message for a field error; `wrong-kind` names what this picker takes. */
function fieldErrorMessage(code, picker, msg, block = null) {
	switch (code) {
		case "invalid": return msg.errorInvalid;
		case "incomplete": return msg.errorIncomplete;
		case "out-of-range": return picker.timeErrorOnly ? msg.errorTimeOutOfRange : msg.errorOutOfRange;
		case "disabled":
			if (picker.timeErrorOnly) return msg.errorTimeDisabled;
			if (block?.reason !== void 0) return interpolate(msg.errorDisabledReason, { reason: block.reason });
			if (block?.code === "past") return msg.reasonPast;
			if (block?.code === "future") return msg.reasonFuture;
			return msg.errorDisabled;
		case "skipped-time": return interpolate(msg.errorSkippedTime, { zone: zoneCity(picker.timeZone ?? "UTC") });
		case "repeated-time": return interpolate(msg.errorRepeatedTime, { zone: zoneCity(picker.timeZone ?? "UTC") });
		case "wrong-kind": {
			const byUnit = {
				day: msg.expectDate,
				week: msg.expectWeek,
				month: msg.expectMonth,
				quarter: msg.expectQuarter,
				year: msg.expectYear
			};
			const expected = picker.mode === "multiple" ? msg.expectDates : picker.isRange && picker.unit === "day" ? msg.expectRange : byUnit[picker.unit];
			return interpolate(msg.errorWrongKind, { expected });
		}
	}
}
/** Natural-language examples for the hint, by what the picker holds. */
function naturalExamples(picker, msg, oneEnd = false) {
	if (picker.mode === "multiple") return "";
	if (picker.unit === "day") return picker.isRange && !oneEnd ? msg.naturalExamplesRange : msg.naturalExamplesDay;
	const unitWord = {
		week: msg.unitWeek,
		month: msg.unitMonth,
		quarter: msg.unitQuarter,
		year: msg.unitYear
	};
	return interpolate(msg.naturalExamplesPeriod, { unit: unitWord[picker.unit] });
}
/** On top of `@kitora/ui`'s outline Button at `sm`: start-aligned label, tabular digits. */
const BUTTON_TRIGGER = "justify-start gap-1.5 ps-2 pe-1.5 font-normal tabular-nums";
/** Opens the surface. Pass it as the `.Surface`'s `trigger` (the default). */
function DatePickerTrigger({ variant = "icon", className, children, "aria-label": ariaLabel, ...rest }) {
	const { picker, field } = useDatePickerContext();
	const valueId = useId();
	const msg = usePickersMessages();
	const off = picker.disabled || picker.readOnly;
	if (variant === "button") {
		const text = formatPickerValue(picker, picker.value, msg, picker.time);
		const label = text || (field.placeholder ?? placeholderFor(picker, msg));
		const name = ariaLabel ?? field["aria-label"];
		const inField = field.labelId !== void 0 && name === void 0;
		const fieldProps = field.labelId !== void 0 ? {
			id: field.id,
			"aria-describedby": field["aria-describedby"],
			"aria-invalid": field.invalid || void 0
		} : {};
		return /* @__PURE__ */ jsx(Button, {
			type: "button",
			variant: "outline",
			size: "sm",
			disabled: off,
			"aria-label": name ? `${name}: ${label}` : void 0,
			...fieldProps,
			...inField ? { "aria-labelledby": `${field.labelId} ${valueId}` } : {},
			"data-date-picker-trigger": field.instance,
			className: cn(BUTTON_TRIGGER, className),
			...rest,
			children: children ?? /* @__PURE__ */ jsxs(Fragment$1, { children: [
				/* @__PURE__ */ jsx(CalendarIcon, {
					size: 14,
					className: "text-muted-foreground"
				}),
				/* @__PURE__ */ jsx(TruncatedText, {
					id: valueId,
					className: cn("flex-1 text-start", !text && "text-muted-foreground"),
					children: label
				}),
				/* @__PURE__ */ jsx(ChevronDown, {
					size: 14,
					className: "text-muted-foreground"
				})
			] })
		});
	}
	const timeOnly = !picker.hasDate;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": ariaLabel ?? (timeOnly ? msg.openTimeList : picker.isRange && picker.unit === "day" ? msg.openRangeCalendar : msg.openCalendar),
		disabled: off,
		className: cn(FIELD_ICON_BUTTON, className),
		...rest,
		children: children ?? (timeOnly ? /* @__PURE__ */ jsx(ClockIcon, { size: 14 }) : /* @__PURE__ */ jsx(CalendarIcon, { size: 14 }))
	});
}
/** Clears the value or the draft (see `variant`). */
function DatePickerClear({ variant = "icon", className, children, "aria-label": ariaLabel }) {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	if (variant === "button") return /* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: "ghost",
		onClick: picker.clearDraft,
		className,
		children: children ?? msg.clear
	});
	if (!hasValue(picker) || picker.disabled || picker.readOnly) return null;
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": ariaLabel ?? (picker.hasDate ? msg.clearDate : msg.clearTime),
		className: cn(FIELD_ICON_BUTTON, className),
		onClick: picker.clear,
		children: children ?? /* @__PURE__ */ jsx(XIcon, {
			size: 14,
			className: "size-3"
		})
	});
}
/** A host's own trigger element, opening the sheet on click after its own handler (unless that prevented the default). */
function sheetOpener(trigger, open) {
	const own = trigger.props.onClick;
	return cloneElement(trigger, { onClick: (event) => {
		own?.(event);
		if (!event.defaultPrevented) open();
	} });
}
/**
* The surface the panel opens in, by the root's `surface`: the overlay kit's
* Popover anchored to the trigger; its `FieldSheet` (a bottom sheet titled by
* `name`, with `footer` pinned under the scrolling body and its own Done
* button only when there is no Apply / Cancel); or inline, a box in the page
* with no trigger, always open.
*/
function DatePickerSurface({ trigger, name, title: heading, side, align, className, footer, children }) {
	const { picker, field, surface } = useDatePickerContext();
	const msg = usePickersMessages();
	const byUnit = {
		day: msg.chooseDate,
		week: msg.chooseWeek,
		month: msg.chooseMonth,
		quarter: msg.chooseQuarter,
		year: msg.chooseYear
	};
	const fallback = picker.precision === null ? byUnit[picker.unit] : picker.hasDate ? msg.chooseDateTime : msg.chooseTime;
	const title = name ?? fallback;
	const sheetTitle = heading ?? name ?? field["aria-label"] ?? fallback;
	const { probe, dir } = useFieldDirection(picker.open);
	if (surface === "inline") return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": name ?? field["aria-label"] ?? fallback,
		"data-slot": "date-picker-inline",
		className: cn("inline-flex w-fit max-w-full flex-col rounded-lg border bg-popover p-2 text-popover-foreground", className),
		children: [children, footer]
	});
	if (surface === "sheet") {
		const open = () => picker.setOpen(true);
		const opener = trigger === null ? null : trigger === void 0 ? /* @__PURE__ */ jsx(DatePickerTrigger, {
			"aria-haspopup": "dialog",
			"aria-expanded": picker.open,
			onClick: open
		}) : sheetOpener(trigger, open);
		return /* @__PURE__ */ jsxs(Fragment$1, { children: [
			probe,
			opener,
			/* @__PURE__ */ jsx(FieldSheet, {
				open: picker.open,
				onOpenChange: picker.setOpen,
				title: sheetTitle,
				closeLabel: msg.done,
				closeButton: footer === void 0,
				footer,
				bodyClassName: "pt-1",
				dir,
				children: /* @__PURE__ */ jsx("div", {
					"data-slot": "date-picker-sheet",
					children
				})
			})
		] });
	}
	return /* @__PURE__ */ jsxs(EnsureOverlayUi, { children: [probe, /* @__PURE__ */ jsx(Popover, {
		name: title,
		dir,
		open: picker.open,
		onOpenChange: (o) => picker.setOpen(o),
		side: side ?? field.side ?? "bottom",
		align: align ?? field.align ?? "start",
		sideOffset: 6,
		className: cn("max-w-none p-2", className),
		trigger: trigger ?? /* @__PURE__ */ jsx(DatePickerTrigger, {}),
		children: /* @__PURE__ */ jsxs("div", {
			dir,
			className: "contents",
			children: [children, footer]
		})
	})] });
}
/**
* The field's writing direction, for a surface portaled out of it: a hidden probe sits where the field is, and its computed direction
* is read when the surface opens, so a picker inside `dir="rtl"` opens a
* right-to-left popover or sheet (chevrons, arrow keys, range band, presets,
* time columns) even when the document is left to right.
*/
function useFieldDirection(open) {
	const ref = useRef(null);
	const [dir, setDir] = useState(void 0);
	useLayoutEffect(() => {
		if (open && ref.current) setDir(isRtl(ref.current) ? "rtl" : "ltr");
	}, [open]);
	return {
		probe: /* @__PURE__ */ jsx("span", {
			ref,
			hidden: true,
			"data-slot": "date-picker-direction"
		}),
		dir
	};
}
/**
* Calendar parts at 44 px: a coarse pointer's targets (every surface). A
* column is 44 px wide where there is room and shrinks evenly where there is
* not (a phone-width inline panel): `max-w-full` on the cells and days, and
* `min-w-0` up the tree so the grid's `minmax(0, 1fr)` columns may narrow.
*/
const TOUCH_CALENDAR = {
	root: "min-w-0 max-w-full",
	months: "min-w-0",
	month: "min-w-0",
	header: "h-11",
	caption: "h-11 text-[15px]",
	cell: "h-11 w-11 max-w-full",
	day: "size-11 max-w-full text-[15px]",
	period: "min-h-11"
};
/** The sheet's vertical month scroller: the months stacked, a gap between them (44 px targets as for touch). */
const SHEET_CALENDAR = {
	...TOUCH_CALENDAR,
	months: "flex-col gap-6"
};
/** Every calendar part, for merging. */
const CALENDAR_PARTS = [
	"root",
	"months",
	"month",
	"header",
	"caption",
	"nav",
	"grid",
	"weekdays",
	"weekday",
	"week",
	"weekNumber",
	"cell",
	"day",
	"periodGrid",
	"period",
	"reason"
];
/** The host's classes after the surface's own, part by part. */
function mergeClassNames(base, own) {
	if (!base || !own) return base ?? own;
	const merged = {};
	for (const part of CALENDAR_PARTS) if (base[part] !== void 0 || own[part] !== void 0) merged[part] = cn(base[part], own[part]);
	return merged;
}
/**
* The calendar for the picker's mode (days, weeks, months, quarters or years),
* editing the draft. In the sheet its months stack into a vertical scroller,
* and in the sheet or under a coarse pointer every target is 44 px.
*/
function DatePickerCalendar({ className, classNames, renderDay, autoFocus }) {
	const { picker, surface, coarse, moreMonths } = useDatePickerContext();
	const own = surface === "sheet" ? SHEET_CALENDAR : coarse ? TOUCH_CALENDAR : void 0;
	const calendar = /* @__PURE__ */ jsx(Calendar, {
		...picker.calendar,
		autoFocus: autoFocus ?? surface !== "inline",
		className,
		classNames: mergeClassNames(own, classNames),
		renderDay
	});
	if (surface !== "sheet") return calendar;
	const system = picker.calendarSystem;
	const last = calendarMonthsFrom(system, picker.month, picker.calendar.numberOfMonths ?? 1).at(-1) ?? picker.month;
	const atMax = picker.max !== void 0 && system.monthEnd(last) >= picker.max;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-scroller",
		className: "flex flex-col items-center gap-2",
		children: [calendar, moreMonths && !atMax ? /* @__PURE__ */ jsx(LaterMonths, { onMore: moreMonths }) : null]
	});
}
/**
* The end of the sheet's month scroller: "Later months" adds months below,
* by a tap or the keyboard, and on its own when it scrolls into view (an
* `IntersectionObserver`, where the engine has one), so a thumb just keeps
* scrolling.
*/
function LaterMonths({ onMore }) {
	const msg = usePickersMessages();
	const ref = useRef(null);
	const more = useRef(onMore);
	useLayoutEffect(() => {
		more.current = onMore;
	});
	useEffect(() => {
		const el = ref.current;
		if (!el || typeof IntersectionObserver === "undefined") return void 0;
		const observer = new IntersectionObserver((entries) => {
			if (entries.some((e) => e.isIntersecting)) more.current();
		});
		observer.observe(el);
		return () => observer.disconnect();
	}, []);
	return /* @__PURE__ */ jsx(Button, {
		ref,
		type: "button",
		variant: "ghost",
		size: "sm",
		"data-slot": "date-picker-later-months",
		onClick: onMore,
		className: "h-11 text-muted-foreground",
		children: msg.laterMonths
	});
}
/**
* The time panel(s) for the picker's time: a list or columns over the
* headless `useTimePanel`, for the draft's day (its `minTime` / `maxTime` and
* `isTimeDisabled`), with the picker's presets. A range has a start and an end
* panel; the end's times before the start are disabled on the same day (and in
* a `time-range` without `overnight`), as are times that break a time range's
* `minLength` / `maxLength`. Renders nothing at day granularity.
*/
function DatePickerTimePanel({ view, end, autoFocus, heading = true, className, "aria-label": ariaLabel }) {
	const { picker, surface, coarse } = useDatePickerContext();
	const touchRows = surface === "sheet" || coarse ? "text-[15px] [&_[role=option]]:h-11" : void 0;
	const msg = usePickersMessages();
	const headingId = useId();
	if (picker.precision === null) return null;
	if (picker.isRange && end === void 0) return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-time-panels",
		className: "flex gap-2",
		children: [/* @__PURE__ */ jsx(DatePickerTimePanel, {
			view,
			end: "start",
			autoFocus,
			heading,
			className
		}), /* @__PURE__ */ jsx(DatePickerTimePanel, {
			view,
			end: "end",
			autoFocus: false,
			heading,
			className
		})]
	});
	const b = picker.timePanelFor(end);
	const title = end === "end" ? msg.endTime : end === "start" ? msg.startTime : msg.time;
	const focus = autoFocus ?? (!picker.hasDate && surface !== "inline");
	const common = {
		value: b.value,
		onChange: b.onChange,
		precision: picker.precision,
		min: b.min,
		max: b.max,
		isTimeDisabled: b.isTimeDisabled,
		locale: picker.locale,
		hourCycle: picker.hourCycle,
		presets: picker.timePresets,
		now: picker.now,
		autoFocus: focus,
		timeZone: b.timeZone,
		date: b.date,
		occurrence: b.occurrence,
		"aria-label": ariaLabel ?? (end === void 0 ? void 0 : title)
	};
	const columns = (view ?? picker.timePanel) === "columns";
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-time-panel",
		"data-end": end,
		className: "flex flex-col gap-1",
		children: [heading ? /* @__PURE__ */ jsx("span", {
			id: headingId,
			className: "flex h-7 items-center px-2 text-[12px] font-medium text-muted-foreground",
			children: title
		}) : null, columns ? /* @__PURE__ */ jsx(TimeColumns, {
			...common,
			minuteStep: picker.minuteStep,
			secondStep: picker.secondStep,
			className: cn(picker.hasDate && "max-sm:[&_[role=listbox]]:h-40", touchRows, className)
		}) : /* @__PURE__ */ jsx(TimeList, {
			...common,
			step: picker.minuteStep,
			className: cn(picker.hasDate && "h-40 sm:h-[232px]", surface === "sheet" && "h-[40dvh] w-full sm:h-[40dvh]", touchRows, className)
		}, b.date ?? "none")]
	});
}
/**
* The zone row of the surface: with `zonePicker` the `TimeZonePicker` (its
* own searchable list in a nested popover; Escape closes only it), which
* switches the display zone and keeps the picked instant; with
* `zonePicker="locked"` the zone shown with a lock and no switch. With
* `secondaryTimeZone` it also says the draft's time in that zone ("9:00 AM New
* York = 7:30 PM Kolkata"), politely announced. Nothing without a zone row to show.
*/
function DatePickerZoneSelect({ className, labels, zones }) {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	const zone = picker.timeZone;
	const nowMs = useCurrentTime();
	if (zone === void 0 || picker.zonePicker === false && picker.secondaryTimeZone === void 0) return null;
	const hint = zoneHintText(picker, msg);
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-zone-select",
		className: cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]", className),
		children: [picker.zonePicker === true ? /* @__PURE__ */ jsx(TimeZonePicker, {
			value: zone,
			onChange: picker.setTimeZone,
			locale: picker.locale,
			zones: zones ?? picker.timeZones,
			labels: {
				trigger: msg.timeZone,
				...labels
			},
			side: "top",
			disabled: picker.disabled || picker.readOnly,
			className: "h-7"
		}) : picker.zonePicker === "locked" ? /* @__PURE__ */ jsxs("span", {
			"data-slot": "date-picker-zone-locked",
			className: "inline-flex items-center gap-1.5 text-muted-foreground",
			children: [
				/* @__PURE__ */ jsx(GlobeIcon, {
					size: 13,
					"aria-hidden": true
				}),
				interpolate(msg.timeZoneLocked, { zone: `${zoneCity(zone)} (${formatOffset(offsetMinutesAt(picker.instants.start ?? nowMs, zone))})` }),
				/* @__PURE__ */ jsx(LockIcon, {
					size: 12,
					"aria-hidden": true
				})
			]
		}) : null, picker.secondaryTimeZone !== void 0 ? /* @__PURE__ */ jsx("span", {
			"data-slot": "date-picker-zone-hint",
			"aria-live": "polite",
			className: "min-w-0 text-muted-foreground tabular-nums",
			children: hint
		}) : null]
	});
}
/** "9:00 AM New York = 7:30 PM Kolkata" for the draft's time (a range: its start and end), with the other zone's day when it differs; empty before a time is picked. */
function zoneHintText(picker, msg) {
	const zone = picker.timeZone;
	const other = picker.secondaryTimeZone;
	if (zone === void 0 || other === void 0 || picker.precision === null) return "";
	const withSeconds = picker.precision === "second";
	const ends = [picker.draftInstants.start, picker.draftInstants.end].filter((e) => e !== null);
	if (ends.length === 0) return "";
	const timeIn = (epoch, z, dateOf) => {
		const w = wallPartsAt(epoch, z, withSeconds);
		const time = w.time ? formatTimeAt(w.time, picker.precision ?? "minute", picker.locale, picker.hourCycle) : "";
		return dateOf !== void 0 && w.date && w.date !== dateOf ? `${dateFormatter(picker.locale, {
			weekday: "short",
			timeZone: "UTC"
		}).format(toUtcDate(w.date))} ${time}` : time;
	};
	const here = ends.map((e) => timeIn(e, zone)).join(" – ");
	const there = ends.map((e) => timeIn(e, other, wallPartsAt(e, zone, withSeconds).date)).join(" – ");
	return interpolate(msg.zoneHint, {
		time: here,
		zone: zoneCity(zone),
		otherTime: there,
		otherZone: zoneCity(other)
	});
}
/** How the presets are laid out: a column beside the calendar, or a row of chips that scrolls sideways (the sheet's). */
const PRESET_LAYOUTS = ["list", "chips"];
/** Presets as a listbox beside the calendar (a row of chips in the sheet), in every date mode (nothing without presets or in the time modes). A click picks one by `presetBehavior`, a double click applies it and closes. */
function DatePickerPresets({ className, layout }) {
	const { picker, surface } = useDatePickerContext();
	if (!picker.hasDate || picker.presets.length === 0) return null;
	return /* @__PURE__ */ jsx(RangePresetList, {
		presets: picker.presets,
		activeId: picker.activePreset?.id,
		className,
		layout: layout ?? (surface === "sheet" ? "chips" : "list"),
		onPick: picker.pickPreset,
		onApply: picker.applyPreset
	});
}
/**
* The compare row (with `compare`): a switch that turns the compare period on,
* its kind (previous period or previous year) as a radio group, and the
* compare range of the draft ("vs Oct 2 – 31, 2026"), politely announced. The
* calendar draws the same range under its days. Nothing when the picker offers
* no compare.
*/
function DatePickerCompare({ className }) {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	const c = picker.compare;
	if (!c.available) return null;
	const kinds = COMPARE_KINDS.map((kind) => ({
		value: kind,
		label: kind === "previous-year" ? msg.comparePreviousYear : msg.comparePreviousPeriod
	}));
	const days = c.draftRange;
	const text = days ? interpolate(msg.compareRange, { range: formatPickerValue(picker, picker.mode === "single" ? days.start : days, msg) }) : "";
	const off = picker.disabled || picker.readOnly;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-compare",
		"data-enabled": c.enabled || void 0,
		className: cn("flex flex-wrap items-center gap-x-2 gap-y-1 text-[12px]", className),
		children: [
			/* @__PURE__ */ jsx(Switch, {
				size: "sm",
				checked: c.enabled,
				onCheckedChange: (on) => c.setEnabled(on),
				label: msg.compare,
				disabled: off
			}),
			c.enabled ? /* @__PURE__ */ jsx(SegmentedControl, {
				semantics: "radio",
				size: "xs",
				options: kinds,
				value: c.kind,
				onValueChange: c.setKind,
				disabled: off,
				"aria-label": msg.compareKind
			}) : null,
			/* @__PURE__ */ jsx("span", {
				"data-slot": "date-picker-compare-range",
				"aria-live": "polite",
				className: "min-w-0 text-muted-foreground tabular-nums",
				children: text
			})
		]
	});
}
/** An open-ended range's buttons (`openEnded`): "No start" keeps only the end, "No end" only the start (of the draft with `confirm`). */
function DatePickerOpenEnds({ className }) {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	if (!picker.openEnded) return null;
	const r = asRange(picker.draft);
	const off = picker.disabled || picker.readOnly;
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-open-ends",
		className: cn("flex flex-wrap gap-1", className),
		children: [/* @__PURE__ */ jsx(Button, {
			type: "button",
			size: "xs",
			variant: "ghost",
			disabled: off || r.start === null,
			onClick: () => picker.openRangeEnd("start"),
			children: msg.openStart
		}), /* @__PURE__ */ jsx(Button, {
			type: "button",
			size: "xs",
			variant: "ghost",
			disabled: off || r.end === null,
			onClick: () => picker.openRangeEnd("end"),
			children: msg.openEnd
		})]
	});
}
/** The draft summary and actions under the calendar. */
function DatePickerFooter({ className, summary = true, children }) {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsxs("div", {
		"data-slot": "date-picker-footer",
		className: cn("flex items-center gap-2 border-t px-2 py-1.5", className),
		children: [summary ? /* @__PURE__ */ jsx(TruncatedText, {
			"data-slot": "date-picker-summary",
			className: "flex-1 text-[12px] text-muted-foreground tabular-nums",
			"aria-live": "polite",
			children: draftSummary(picker, msg)
		}) : null, children]
	});
}
/** A time range's length: "8 h", "45 min", "8 h 30 min". */
function durationText(totalSeconds, msg) {
	const hours = Math.floor(totalSeconds / SECONDS_PER_HOUR);
	const minutes = Math.floor(totalSeconds % SECONDS_PER_HOUR / 60);
	return [hours > 0 ? interpolate(msg.durationHours, { count: hours }) : "", minutes > 0 || hours === 0 ? interpolate(msg.durationMinutes, { count: minutes }) : ""].filter(Boolean).join(" ");
}
/** "15 – 21 Oct 2026 · 7 days · at least 3" (or "3 nights" with `lengthUnit="nights"`), "9:00 PM – 5:00 AM · 8 h", or the prompt for the first click. */
function draftSummary(picker, msg) {
	const text = formatPickerValue(picker, picker.draft, msg, picker.draftTime);
	if (picker.mode === "time-range") {
		const t = asTimeRange(picker.draftTime);
		const length = t.start && t.end ? timeRangeSeconds(t.start, t.end, true) : null;
		return text && length !== null ? `${text} · ${durationText(length, msg)}` : text || placeholderFor(picker, msg);
	}
	if (!text) return picker.isRange ? picker.unit === "day" ? msg.pickStartDay : msg.pickStart : placeholderFor(picker, msg);
	if (picker.unit !== "day" || !picker.isRange || !isCompleteValue(picker.draft)) return text;
	const count = rangeLengthIn(asRange(picker.draft), picker.lengthUnit);
	const nights = picker.lengthUnit === "nights";
	return `${text} · ${interpolate(nights ? count === 1 ? msg.rangeNight : msg.rangeNights : count === 1 ? msg.rangeDay : msg.rangeDays, { count })}${picker.tooShort && picker.minLength !== void 0 ? ` · ${interpolate(msg.rangeAtLeast, { count: picker.minLength })}` : ""}`;
}
/** Commits the draft and closes; disabled until the draft is complete and long enough. */
function DatePickerApply({ className, children }) {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx(Button, {
		size: "sm",
		disabled: !picker.canApply,
		onClick: picker.apply,
		className,
		children: children ?? msg.apply
	});
}
/** Drops the draft and closes. */
function DatePickerCancel({ className, children }) {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx(Button, {
		size: "sm",
		variant: "outline",
		onClick: picker.cancel,
		className,
		children: children ?? msg.cancel
	});
}
/** A polite live region that speaks each committed value ("Q4 2026 selected", plus the rule it breaks), silent until the first commit. */
function DatePickerAnnouncer() {
	const { picker } = useDatePickerContext();
	const msg = usePickersMessages();
	const text = formatPickerValue(picker, picker.value, msg, picker.time);
	return /* @__PURE__ */ jsx("span", {
		role: "status",
		"data-slot": "date-picker-announcer",
		className: "sr-only",
		children: picker.commits === 0 ? "" : text ? interpolate(msg.selectedValue, { value: text }) + (picker.valueError ? ` · ${fieldErrorMessage(picker.valueError, picker, msg, picker.valueBlock)}` : "") : msg.cleared
	});
}
function DatePickerPreset(props) {
	const value = useRootValue(props);
	const { picker, surface, touchField } = value;
	const { clearable = true, footer, calendarClassNames, className } = props;
	const sheet = surface === "sheet";
	const withPresets = picker.hasDate && picker.presets.length > 0;
	const compareRow = picker.compare.available ? /* @__PURE__ */ jsx(DatePickerCompare, { className: "mt-2 w-0 min-w-full border-t pt-2" }) : null;
	const openEnds = picker.openEnded ? /* @__PURE__ */ jsx(DatePickerOpenEnds, { className: "mt-1.5 w-0 min-w-full justify-end" }) : null;
	const buttons = /* @__PURE__ */ jsxs(Fragment$1, { children: [
		/* @__PURE__ */ jsx(DatePickerClear, { variant: "button" }),
		/* @__PURE__ */ jsx(DatePickerCancel, {}),
		/* @__PURE__ */ jsx(DatePickerApply, {})
	] });
	const sheetFooter = sheet && picker.confirm ? /* @__PURE__ */ jsx(DatePickerFooter, {
		className: "w-full flex-wrap justify-end border-t-0 p-0 [&>[data-slot=date-picker-summary]]:basis-full",
		children: buttons
	}) : void 0;
	const actions = picker.confirm && !sheet ? /* @__PURE__ */ jsx(DatePickerFooter, {
		className: withPresets ? "w-0 min-w-full flex-wrap justify-end" : "-mx-2 -mb-2 mt-1.5 w-0 min-w-[calc(100%+1rem)] flex-wrap justify-end [&>[data-slot=date-picker-summary]]:basis-full",
		children: buttons
	}) : null;
	const custom = footer ? /* @__PURE__ */ jsx(DatePickerFooter, {
		summary: false,
		className: "w-0 min-w-full gap-1 px-0 pt-1.5 pb-0",
		children: footer(picker.pick)
	}) : null;
	let panel;
	let panelClass;
	if (sheet) panel = /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-2",
		children: [
			withPresets ? /* @__PURE__ */ jsx(DatePickerPresets, {}) : null,
			picker.hasDate ? /* @__PURE__ */ jsx(DatePickerCalendar, { classNames: calendarClassNames }) : null,
			picker.precision !== null ? /* @__PURE__ */ jsx("div", {
				className: cn(picker.hasDate && "border-t pt-2"),
				children: /* @__PURE__ */ jsx(DatePickerTimePanel, { heading: picker.isRange || picker.hasDate })
			}) : null,
			/* @__PURE__ */ jsx(DatePickerZoneSelect, { className: "border-t pt-2" }),
			compareRow,
			openEnds,
			custom
		]
	});
	else if (picker.precision !== null) {
		const body = picker.hasDate ? /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col items-start gap-2 sm:flex-row",
			children: [
				withPresets ? /* @__PURE__ */ jsx(DatePickerPresets, { className: "-my-1 -ms-1" }) : null,
				/* @__PURE__ */ jsx(DatePickerCalendar, { classNames: calendarClassNames }),
				/* @__PURE__ */ jsx("div", {
					className: "border-t pt-2 sm:border-t-0 sm:border-s sm:ps-2 sm:pt-0",
					children: /* @__PURE__ */ jsx(DatePickerTimePanel, {})
				})
			]
		}) : /* @__PURE__ */ jsx(DatePickerTimePanel, { heading: picker.isRange });
		panelClass = picker.hasDate ? void 0 : "min-w-0 p-1";
		panel = /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col",
			children: [
				body,
				/* @__PURE__ */ jsx(DatePickerZoneSelect, { className: "mt-2 w-0 min-w-full border-t pt-2" }),
				custom,
				actions
			]
		});
	} else if (withPresets) {
		panelClass = "p-0";
		panel = /* @__PURE__ */ jsxs("div", {
			className: "flex flex-col sm:flex-row",
			children: [/* @__PURE__ */ jsx(DatePickerPresets, { className: "max-sm:w-0 max-sm:min-w-full" }), /* @__PURE__ */ jsxs("div", {
				className: "flex flex-col",
				children: [/* @__PURE__ */ jsxs("div", {
					className: "flex w-max max-w-full flex-col p-2",
					children: [
						/* @__PURE__ */ jsx(DatePickerCalendar, { classNames: calendarClassNames }),
						compareRow,
						openEnds,
						custom
					]
				}), actions]
			})]
		});
	} else panel = /* @__PURE__ */ jsxs("div", {
		className: "flex w-max max-w-full flex-col",
		children: [
			/* @__PURE__ */ jsx(DatePickerCalendar, { classNames: calendarClassNames }),
			compareRow,
			openEnds,
			custom,
			actions
		]
	});
	if (surface === "inline") return /* @__PURE__ */ jsxs(DatePickerContext.Provider, {
		value,
		children: [
			/* @__PURE__ */ jsx(DatePickerSurface, {
				className: cn(panelClass, className),
				children: panel
			}),
			/* @__PURE__ */ jsx(DatePickerHiddenInputs, {}),
			/* @__PURE__ */ jsx(DatePickerAnnouncer, {})
		]
	});
	return /* @__PURE__ */ jsxs(DatePickerContext.Provider, {
		value,
		children: [/* @__PURE__ */ jsx(DatePickerField, {
			className,
			end: /* @__PURE__ */ jsxs(Fragment$1, { children: [clearable ? /* @__PURE__ */ jsx(DatePickerClear, {}) : null, /* @__PURE__ */ jsx(DatePickerSurface, {
				className: panelClass,
				footer: sheetFooter,
				trigger: touchField ? null : void 0,
				children: panel
			})] })
		}), /* @__PURE__ */ jsx(DatePickerAnnouncer, {})]
	});
}
/** One date picker for every mode, plus its parts for composing your own (see file header). */
const DatePicker = /* @__PURE__ */ Object.assign(DatePickerPreset, {
	Root: DatePickerRoot,
	Field: DatePickerField,
	TextField: DatePickerTextField,
	Trigger: DatePickerTrigger,
	Clear: DatePickerClear,
	Surface: DatePickerSurface,
	Presets: DatePickerPresets,
	Compare: DatePickerCompare,
	OpenEnds: DatePickerOpenEnds,
	Calendar: DatePickerCalendar,
	TimePanel: DatePickerTimePanel,
	ZoneSelect: DatePickerZoneSelect,
	Footer: DatePickerFooter,
	Apply: DatePickerApply,
	Cancel: DatePickerCancel,
	Announcer: DatePickerAnnouncer,
	/** The hidden inputs that post the value (and `required`'s stand-in), for a composition with no `.Field` (a button trigger only). */
	HiddenInputs: DatePickerHiddenInputs
});
/** A ready-made footer button for `DatePicker`: jumps to today. */
function TodayButton({ pick, label: labelProp, today: todayProp }) {
	const msg = usePickersMessages();
	const label = labelProp ?? msg.today;
	const nowMs = useCurrentTime();
	const zone = useDefaultTimeZone();
	const today = todayProp ?? todayIso(zone, new Date(nowMs));
	return /* @__PURE__ */ jsx(Button, {
		type: "button",
		variant: "ghost",
		size: "xs",
		onClick: () => pick(today),
		className: "text-muted-foreground hover:text-foreground",
		children: label
	});
}
/** The English label each built-in preset id has in the `core/range.ts` lists. */
const BUILT_IN_PRESET_LABELS = /* @__PURE__ */ new Map(Object.values(PRESETS_BY_MODE).flatMap((list) => list.map((p) => [p.id, p.label])));
const isPresetMessageId = (id) => Object.hasOwn(PRESET_MESSAGE_KEYS, id);
/** A preset's label: the catalog's text for a built-in preset that kept its English label, else the host's own label. */
function presetLabel(preset, msg) {
	if (!isPresetMessageId(preset.id) || BUILT_IN_PRESET_LABELS.get(preset.id) !== preset.label) return preset.label;
	return msg[PRESET_MESSAGE_KEYS[preset.id]];
}
/**
* The presets as an APG single-select listbox: one tab stop, ↑/↓, Home/End and
* typeahead from the keyboard kit's roving list, Enter picks (Space is the
* button's own click), `aria-selected` marks the preset the draft matches.
* Its own component so the roving list lives exactly as long as the popover.
*/
function RangePresetList({ presets, activeId, className, layout, onPick, onApply }) {
	const msg = usePickersMessages();
	const label = (p) => presetLabel(p, msg);
	const initial = presets.findIndex((p) => p.id === activeId);
	const chips = layout === "chips";
	const { ref } = useRoving({
		orientation: chips ? "horizontal" : "vertical",
		typeahead: true,
		initial: initial < 0 ? void 0 : initial,
		onActivate: (index) => {
			const preset = presets[index];
			if (preset) onPick(preset);
		}
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "listbox",
		"aria-label": msg.presets,
		"aria-orientation": chips ? "horizontal" : "vertical",
		"data-slot": "range-presets",
		"data-layout": layout,
		className: cn(chips ? "-mx-3 flex gap-2 overflow-x-auto overscroll-x-contain px-3 pb-1" : "flex flex-wrap gap-px border-b p-1.5 sm:w-36 sm:flex-col sm:flex-nowrap sm:border-e sm:border-b-0", className),
		children: presets.map((p) => /* @__PURE__ */ jsx("button", {
			type: "button",
			role: "option",
			"data-roving-item": "",
			"data-roving-label": label(p),
			"aria-selected": activeId === p.id,
			"data-active": activeId === p.id || void 0,
			onClick: () => onPick(p),
			onDoubleClick: () => onApply(p),
			className: cn(chips ? "flex h-11 shrink-0 items-center rounded-full border px-4 text-[14px] whitespace-nowrap outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" : "flex h-7 items-center rounded-md px-2 text-start text-[13px] outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring", activeId === p.id && cn("bg-[color:color-mix(in_oklab,var(--dk-calendar-mark,var(--primary))_10%,transparent)] text-[color:var(--dk-calendar-mark,var(--primary))]", "dark:bg-[color:color-mix(in_oklab,var(--dk-calendar-mark,var(--primary))_20%,transparent)]", "font-medium"), chips && activeId === p.id && "border-[color:color-mix(in_oklab,var(--dk-calendar-mark,var(--primary))_40%,transparent)]"),
			children: label(p)
		}, p.id))
	});
}
//#endregion
export { DATE_PICKER_SURFACES, DateInput, DatePicker, PRESET_LAYOUTS, SHEET_MAX_MONTHS, SHEET_MONTHS, TodayButton, dateOutOfBounds, fieldErrorMessage, formatPickerValue, presetLabel, useDatePickerContext };
