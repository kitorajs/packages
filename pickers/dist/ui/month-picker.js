"use client";
import { endOfMonth } from "../core/date.js";
import { usePickersMessages } from "./messages.js";
import { DatePicker, useDatePickerContext } from "./date-picker.js";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/month-picker.tsx
/** A month or year bound given as any day in it (or `YYYY-MM`), as the first or last day the picker allows. */
const monthFloor = (iso) => iso ? `${iso.slice(0, 7)}-01` : void 0;
const monthCeiling = (iso) => iso ? endOfMonth(`${iso.slice(0, 7)}-01`) : void 0;
const yearString = (year) => String(year).padStart(4, "0");
/** Choose a month (`YYYY-MM`) from a popover month grid with year paging. */
function MonthPicker({ value, defaultValue = null, onChange, open, defaultOpen = false, onOpenChange, min, max, locale, placeholder: placeholderProp, disabled, name, form, required, invalid, id, align = "start", className, ...aria }) {
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsxs(DatePicker.Root, {
		mode: "month",
		value,
		defaultValue,
		onChange: (v) => v !== null && onChange?.(v),
		open,
		defaultOpen,
		onOpenChange,
		min: monthFloor(min),
		max: monthCeiling(max),
		locale,
		disabled,
		name,
		form,
		required,
		invalid,
		id,
		placeholder: placeholderProp ?? msg.pickMonth,
		"aria-label": aria["aria-label"],
		children: [
			/* @__PURE__ */ jsx(MonthYearSurface, {
				name: aria["aria-label"] ?? msg.chooseMonth,
				align,
				className
			}),
			/* @__PURE__ */ jsx(DatePicker.HiddenInputs, {}),
			/* @__PURE__ */ jsx(DatePicker.Announcer, {})
		]
	});
}
/** Choose a year from a popover page of twelve, PageUp/PageDown for the next page. */
function YearPicker({ value, defaultValue = null, onChange, open, defaultOpen = false, onOpenChange, min, max, locale, placeholder: placeholderProp, disabled, name, form, required, invalid, id, align = "start", className, ...aria }) {
	const msg = usePickersMessages();
	return /* @__PURE__ */ jsxs(DatePicker.Root, {
		mode: "year",
		value: value === void 0 ? void 0 : value === null ? null : yearString(value),
		defaultValue: defaultValue === null ? null : yearString(defaultValue),
		onChange: (v) => v !== null && onChange?.(Number(v)),
		open,
		defaultOpen,
		onOpenChange,
		min: min === void 0 ? void 0 : `${yearString(min)}-01-01`,
		max: max === void 0 ? void 0 : `${yearString(max)}-12-31`,
		locale,
		disabled,
		name,
		form,
		required,
		invalid,
		id,
		placeholder: placeholderProp ?? msg.pickYear,
		"aria-label": aria["aria-label"],
		children: [
			/* @__PURE__ */ jsx(MonthYearSurface, {
				name: aria["aria-label"] ?? msg.chooseYear,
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
function MonthYearSurface({ name, align, className }) {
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
export { MonthPicker, YearPicker };
