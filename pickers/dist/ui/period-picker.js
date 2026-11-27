"use client";
import { EMPTY_RANGE } from "../core/range.js";
import { periodEnd, periodStart } from "../core/period.js";
import { usePickersMessages } from "./messages.js";
import { DatePicker, useDatePickerContext } from "./date-picker.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/period-picker.tsx
/** Choose a week from a popover calendar with week numbers: a click (or Enter) on any day picks its whole week. */
function WeekPicker({ value, defaultValue = null, onChange, open, defaultOpen = false, onOpenChange, min, max, locale, weekStartsOn, weekNumbers = true, placeholder: placeholderProp, disabled, name, startName, endName, form, required, invalid, id, align = "start", className, ...aria }) {
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsxs(DatePicker.Root, {
		mode: "week",
		value: value === void 0 ? void 0 : value ?? EMPTY_RANGE,
		defaultValue: defaultValue ?? EMPTY_RANGE,
		onChange: (v, details) => v.start !== null && v.end !== null && details.isoWeek !== void 0 && onChange?.(v, { isoWeek: details.isoWeek }),
		open,
		defaultOpen,
		onOpenChange,
		min,
		max,
		locale,
		weekStartsOn,
		weekNumbers,
		disabled,
		name,
		startName,
		endName,
		form,
		required,
		invalid,
		id,
		placeholder: placeholderProp ?? msg.pickWeek,
		"aria-label": aria["aria-label"],
		children: [
			/* @__PURE__ */ jsx(PeriodSurface, {
				name: aria["aria-label"] ?? msg.chooseWeek,
				align,
				className
			}),
			/* @__PURE__ */ jsx(DatePicker.HiddenInputs, {}),
			/* @__PURE__ */ jsx(DatePicker.Announcer, {})
		]
	});
}
/** Choose a quarter (`YYYY-Qn`) from a popover grid of four quarters with year paging. */
function QuarterPicker({ value, defaultValue = null, onChange, open, defaultOpen = false, onOpenChange, min, max, locale, placeholder: placeholderProp, disabled, name, form, required, invalid, id, align = "start", className, ...aria }) {
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsxs(DatePicker.Root, {
		mode: "quarter",
		value,
		defaultValue,
		onChange: (v) => v !== null && onChange?.(v),
		open,
		defaultOpen,
		onOpenChange,
		min: min ? periodStart(min, "quarter") : void 0,
		max: max ? periodEnd(max, "quarter") : void 0,
		locale,
		disabled,
		name,
		form,
		required,
		invalid,
		id,
		placeholder: placeholderProp ?? msg.pickQuarter,
		"aria-label": aria["aria-label"],
		children: [
			/* @__PURE__ */ jsx(PeriodSurface, {
				name: aria["aria-label"] ?? msg.chooseQuarter,
				align,
				className
			}),
			/* @__PURE__ */ jsx(DatePicker.HiddenInputs, {}),
			/* @__PURE__ */ jsx(DatePicker.Announcer, {})
		]
	});
}
/**
* The presets' surface: a button `.Trigger` opening the `.Surface` with the `.Calendar`. In a popover a pick commits and
* closes. In the phone sheet the picker confirms (the root's default there), so the sheet pins Clear / Cancel / Apply, as
* the `DatePicker` preset's sheet does; without them the pick stayed a draft and the sheet's Done closed it unsaved.
*/
function PeriodSurface({ name, align, className }) {
	const { picker, surface } = useDatePickerContext();
	const footer = surface === "sheet" && picker.confirm ? /* @__PURE__ */ jsxs(DatePicker.Footer, {
		className: "w-full flex-wrap justify-end border-t-0 p-0 [&>[data-slot=date-picker-summary]]:basis-full",
		children: [
			/* @__PURE__ */ jsx(DatePicker.Clear, { variant: "button" }),
			/* @__PURE__ */ jsx(DatePicker.Cancel, {}),
			/* @__PURE__ */ jsx(DatePicker.Apply, {})
		]
	}) : void 0;
	return /* @__PURE__ */ jsx(DatePicker.Surface, {
		name,
		align,
		footer,
		trigger: /* @__PURE__ */ jsx(DatePicker.Trigger, {
			variant: "button",
			className
		}),
		children: /* @__PURE__ */ jsx(DatePicker.Calendar, {})
	});
}
//#endregion
export { QuarterPicker, WeekPicker };
