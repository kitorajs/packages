"use client";
import { cn } from "./utils.js";
import "react";
import { ChevronDownIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/native-select.tsx
/** Today's control: the `sm` size. Kept as one string so the default markup stays what it was. */
const NATIVE_SELECT_CLASS = "h-[var(--dk-select-h-sm,calc(var(--spacing)*7))] w-full min-w-0 cursor-pointer appearance-none rounded-[var(--dk-select-radius-sm,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-select-native-bg,var(--background))] shadow-[shadow:var(--dk-select-shadow,0_0_#0000)] py-0 ps-2 pe-7 text-[13px] text-foreground outline-none transition-colors focus-visible:border-[color:var(--dk-select-focus-border,var(--ring))] focus-visible:ring-[length:var(--dk-select-ring-w,3px)] focus-visible:inset-shadow-[var(--dk-select-focus-line,0_0_#0000)] focus-visible:outline-hidden focus-visible:ring-[color:var(--dk-select-ring,color-mix(in_oklab,var(--ring)_50%,transparent))] disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive dark:bg-[color:var(--dk-select-native-bg,color-mix(in_oklab,var(--input)_30%,transparent))]";
/** The invalid ring `SELECT_TRIGGER_CLASS` draws, so a native and a styled select in one form fail alike. */
const NATIVE_SELECT_INVALID_CLASS = "aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40";
/** `size="default"`: `SelectTrigger`'s default height, corner and text size (tailwind-merge drops the `sm` ones). */
const NATIVE_SELECT_DEFAULT_SIZE_CLASS = "h-[var(--dk-select-h-default,calc(var(--spacing)*8))] rounded-[var(--dk-select-radius,calc(var(--radius)*0.75))] ps-2.5 text-sm";
const OPTION_CLASS = "bg-background text-foreground";
const isGroup = (entry) => "options" in entry;
/** One `<option>`, drawn on the page colours (where a platform lets an option be styled). */
function NativeSelectOption({ className, ...props }) {
	return /* @__PURE__ */ jsx("option", {
		"data-slot": "native-select-option",
		className: cn(OPTION_CLASS, className),
		...props
	});
}
/** An `<optgroup>`: `label` names the group; `disabled` disables every option in it. */
function NativeSelectOptGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("optgroup", {
		"data-slot": "native-select-optgroup",
		className: cn(OPTION_CLASS, className),
		...props
	});
}
/**
* A native select. Invariant: a controlled `value` is one of the option values (or `""` with a `placeholder`);
* the chevron is decorative (the platform control stays the whole hit area).
*/
function NativeSelect({ value, defaultValue, onChange, onValueChange, options, children, placeholder, size = "sm", className, selectClassName, optionClassName, ...props }) {
	const renderOption = (option) => /* @__PURE__ */ jsx("option", {
		value: option.value,
		lang: option.lang,
		disabled: option.disabled,
		className: cn(OPTION_CLASS, optionClassName),
		children: option.label
	}, option.value);
	const initial = value === void 0 && defaultValue === void 0 && placeholder !== void 0 ? "" : defaultValue;
	return /* @__PURE__ */ jsxs("span", {
		"data-slot": "native-select-wrapper",
		"data-size": size,
		className: cn("relative inline-flex w-fit items-center", className),
		children: [/* @__PURE__ */ jsxs("select", {
			"data-slot": "native-select",
			"data-size": size,
			...value !== void 0 ? { value } : { defaultValue: initial },
			onChange: (event) => {
				onChange?.(event);
				onValueChange?.(event.currentTarget.value);
			},
			className: cn(NATIVE_SELECT_CLASS, NATIVE_SELECT_INVALID_CLASS, size === "default" && NATIVE_SELECT_DEFAULT_SIZE_CLASS, selectClassName),
			...props,
			children: [placeholder !== void 0 ? /* @__PURE__ */ jsx("option", {
				value: "",
				disabled: true,
				className: cn(OPTION_CLASS, optionClassName),
				children: placeholder
			}) : null, children ?? options?.map((entry) => isGroup(entry) ? /* @__PURE__ */ jsx("optgroup", {
				label: entry.label,
				disabled: entry.disabled,
				className: OPTION_CLASS,
				children: entry.options.map(renderOption)
			}, `group:${entry.label}`) : renderOption(entry))]
		}), /* @__PURE__ */ jsx(ChevronDownIcon, {
			"aria-hidden": "true",
			className: cn("pointer-events-none absolute end-2 size-3.5 text-muted-foreground", size === "default" && "end-2.5 size-4")
		})]
	});
}
//#endregion
export { NativeSelect, NativeSelectOptGroup, NativeSelectOption };
