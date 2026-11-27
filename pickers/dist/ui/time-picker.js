"use client";
import { hourCycleOf } from "../core/time.js";
import { useControllableState } from "../react/use-controllable-state.js";
import { usePickersMessages } from "./messages.js";
import { DateSegments } from "./date-segments.js";
import { DatePicker } from "./date-picker.js";
import { useMemo } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/time-picker.tsx
const outOfTimeBounds = (value, min, max) => !!value && (min !== void 0 && value < min || max !== void 0 && value > max);
/** A typed-segment time input (see file header). */
function TimeInput({ value: controlled, defaultValue = null, onChange, seconds, hour12, min, max, locale, disabled, readOnly, invalid, name, className, id, end, ...aria }) {
	const msg = usePickersMessages();
	const shape = useMemo(() => ({
		date: false,
		time: true,
		seconds,
		hour12
	}), [seconds, hour12]);
	const [value, setValue] = useControllableState({
		value: controlled,
		defaultValue,
		onChange
	});
	return /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(DateSegments, {
		shape,
		date: null,
		time: value,
		onValue: (v) => setValue(v.time),
		locale,
		disabled,
		readOnly,
		invalid: invalid || outOfTimeBounds(value, min, max),
		"aria-label": aria["aria-label"] ?? msg.time,
		id,
		className,
		end
	}), name ? /* @__PURE__ */ jsx("input", {
		type: "hidden",
		name,
		value: value ?? ""
	}) : null] });
}
/**
* A time field with a list of times in a popover (see file header): a preset
* of `DatePicker` in `time` mode, built only from its parts and holding no
* state of its own.
*/
function TimePicker({ step = 30, isTimeDisabled, clearable = true, align = "start", open, defaultOpen = false, onOpenChange, value, defaultValue = null, onChange, seconds, hour12, min, max, locale, disabled, readOnly, invalid, name, className, id, ...aria }) {
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx(DatePicker.Root, {
		mode: "time",
		granularity: seconds ? "second" : "minute",
		timePanel: "list",
		value,
		defaultValue,
		onChange: onChange ? (v) => onChange(v) : void 0,
		open,
		defaultOpen,
		onOpenChange,
		minuteStep: step,
		hourCycle: hourCycleOf(hour12),
		minTime: min,
		maxTime: max,
		isTimeDisabled: isTimeDisabled ? (t) => isTimeDisabled(t) : void 0,
		locale,
		disabled,
		readOnly,
		invalid,
		name,
		id,
		"aria-label": aria["aria-label"] ?? msg.time,
		children: /* @__PURE__ */ jsx(DatePicker.Field, {
			className,
			end: /* @__PURE__ */ jsxs(Fragment$1, { children: [clearable ? /* @__PURE__ */ jsx(DatePicker.Clear, { "aria-label": msg.clearTime }) : null, /* @__PURE__ */ jsx(DatePicker.Surface, {
				name: msg.chooseTime,
				align,
				className: "min-w-0 p-1",
				children: /* @__PURE__ */ jsx(DatePicker.TimePanel, { heading: false })
			})] })
		})
	});
}
/**
* One field with date and time segments, plus a calendar and a time list in
* one popover: a preset of `DatePicker` at `minute` granularity, built only
* from its parts and holding no state of its own. A day picked before its
* time waits in the popover; a time completes the value and closes it.
*/
function DateTimePicker({ value, defaultValue = null, onChange, open, defaultOpen = false, onOpenChange, min, max, isDateDisabled, isTimeDisabled, step = 30, hour12, locale, weekStartsOn, disabled, clearable = true, name, className, ...aria }) {
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsx(DatePicker.Root, {
		granularity: "minute",
		timePanel: "list",
		value,
		defaultValue,
		onChange: onChange ? (v) => onChange(v) : void 0,
		open,
		defaultOpen,
		onOpenChange,
		min,
		max,
		isDateDisabled,
		isTimeDisabled,
		minuteStep: step,
		hourCycle: hourCycleOf(hour12),
		locale,
		weekStartsOn,
		disabled,
		name,
		"aria-label": aria["aria-label"] ?? msg.dateTime,
		children: /* @__PURE__ */ jsx(DatePicker.Field, {
			className,
			end: /* @__PURE__ */ jsxs(Fragment$1, { children: [clearable ? /* @__PURE__ */ jsx(DatePicker.Clear, { "aria-label": msg.clear }) : null, /* @__PURE__ */ jsx(DatePicker.Surface, {
				name: msg.chooseDateTime,
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col items-start gap-2 sm:flex-row",
					children: [/* @__PURE__ */ jsx(DatePicker.Calendar, {}), /* @__PURE__ */ jsx("div", {
						className: "border-t pt-2 sm:border-t-0 sm:border-s sm:ps-2 sm:pt-0",
						children: /* @__PURE__ */ jsx(DatePicker.TimePanel, {})
					})]
				})
			})] })
		})
	});
}
//#endregion
export { DateTimePicker, TimeInput, TimePicker };
