"use client";
import { DEFAULT_RANGE_PRESETS, EMPTY_RANGE } from "../core/range.js";
import { usePickersMessages } from "./messages.js";
import { DatePicker } from "./date-picker.js";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/date-range-picker.tsx
/** A start/end date pair with presets and a two-month calendar (see file header). */
function DateRangePicker({ value, defaultValue = EMPTY_RANGE, onChange, open, defaultOpen = false, onOpenChange, formatter, classNames = {}, presets = DEFAULT_RANGE_PRESETS, min, max, isDateDisabled, minDays, maxDays, locale, weekStartsOn, numberOfMonths = 2, today, align = "start", disabled, name, startName, endName, form, required, invalid, id, className, ...aria }) {
	const msg = usePickersMessages();
	const label = aria["aria-label"] ?? msg.dateRange;
	return /* @__PURE__ */ jsxs(DatePicker.Root, {
		mode: "range",
		confirm: true,
		value,
		defaultValue,
		onChange: onChange ? (v) => onChange(v) : void 0,
		open,
		defaultOpen,
		onOpenChange,
		formatter,
		presets,
		min,
		max,
		isDateDisabled,
		minLength: minDays,
		maxLength: maxDays,
		locale,
		weekStartsOn,
		numberOfMonths,
		today,
		disabled,
		name,
		startName,
		endName,
		form,
		required,
		invalid,
		id,
		"aria-label": label,
		children: [/* @__PURE__ */ jsx(DatePicker.Field, {
			className: cn(classNames.root, className),
			end: /* @__PURE__ */ jsx(DatePicker.Surface, {
				name: label,
				align,
				className: "p-0",
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex flex-col sm:flex-row",
					children: [/* @__PURE__ */ jsx(DatePicker.Presets, { className: cn("max-sm:w-0 max-sm:min-w-full", classNames.presets) }), /* @__PURE__ */ jsxs("div", {
						className: "flex flex-col",
						children: [/* @__PURE__ */ jsx("div", {
							className: "p-2",
							children: /* @__PURE__ */ jsx(DatePicker.Calendar, { classNames: classNames.calendar })
						}), /* @__PURE__ */ jsxs(DatePicker.Footer, {
							className: cn("w-0 min-w-full flex-wrap justify-end", classNames.footer),
							children: [
								/* @__PURE__ */ jsx(DatePicker.Clear, { variant: "button" }),
								/* @__PURE__ */ jsx(DatePicker.Cancel, {}),
								/* @__PURE__ */ jsx(DatePicker.Apply, {})
							]
						})]
					})]
				})
			})
		}), /* @__PURE__ */ jsx(DatePicker.Announcer, {})]
	});
}
//#endregion
export { DateRangePicker };
