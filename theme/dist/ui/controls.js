"use client";
import { formatHex, formatOklch, parseColor } from "../core/color.js";
import { DENSITIES } from "../core/scales.js";
import { THEME_MODES } from "../dom/index.js";
import { useControllable, useOptionalTheme } from "../react/index.js";
import { useCallback, useEffect, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { InputGroup, InputGroupAddon, InputGroupInput } from "@kitora/ui/input-group";
import { SegmentedControl } from "@kitora/ui/segmented-control";
import { cn } from "@kitora/ui/utils";
//#region src/ui/controls.tsx
/**
* The kit's look on top of @kitora/ui's SegmentedControl, kept exactly as it was: a wrapping track, and the chosen
* segment filled with the toggle slot's pressed colour (`--dk-toggle-pressed`, else `--muted`) rather than ui's raised
* `bg-background`. That fill used to come from a `data-state="on"` this control wrote and Toggle styled; it is now
* asked for directly, so no `data-state` is written. The segment height and text size are ui's `xs` / `sm`.
*/
const ROOT_CLASSES = "max-w-full flex-wrap gap-0.5 rounded-md border bg-muted/60 p-0.5";
const ITEM_CLASSES = "min-w-0 gap-1 rounded-[calc(var(--radius)*0.75)] px-2 font-medium text-muted-foreground hover:bg-transparent hover:text-foreground aria-pressed:bg-[color:var(--dk-toggle-pressed,var(--muted))] aria-pressed:text-foreground aria-pressed:shadow-sm [&_svg]:size-3.5";
/**
* One choice of several drawn as segments: @kitora/ui's SegmentedControl (toggle semantics, on ToggleGroup): one
* tab stop, arrow keys and Home/End move focus, Space/Enter picks. Always exactly one value: pressing the active
* segment again does not clear it. Controlled or not.
*/
function SegmentedControl$1({ value: valueProp, defaultValue, onChange: onChangeProp, options, label, className, classNames, size = "sm" }) {
	const first = options[0]?.value;
	const report = useCallback((next) => {
		if (next !== void 0) onChangeProp?.(next);
	}, [onChangeProp]);
	const [own, onChange] = useControllable(valueProp, defaultValue ?? first, report);
	const value = own ?? first;
	return /* @__PURE__ */ jsx(SegmentedControl, {
		"aria-label": label,
		"data-value": value,
		value,
		onValueChange: onChange,
		options,
		size,
		className: cn(ROOT_CLASSES, classNames?.root, className),
		classNames: { item: cn(ITEM_CLASSES, classNames?.item) }
	});
}
const MODE_LABEL = {
	light: "Light",
	dark: "Dark",
	system: "System"
};
/** Light / Dark / System. Reads and writes the nearest ThemeProvider unless `value` + `onChange` are given. */
function ModeToggle({ value, onChange, className, labels = MODE_LABEL }) {
	const ctx = useOptionalTheme();
	const mode = value ?? ctx?.mode ?? "system";
	const set = onChange ?? ctx?.setMode ?? (() => {});
	return /* @__PURE__ */ jsx(SegmentedControl$1, {
		label: "Colour mode",
		value: mode,
		onChange: set,
		options: THEME_MODES.map((m) => ({
			value: m,
			label: labels[m],
			title: MODE_LABEL[m]
		})),
		className
	});
}
const DENSITY_LABEL = {
	compact: "Compact",
	comfortable: "Comfortable"
};
/** Compact / Comfortable, same provider-or-props contract as {@link ModeToggle}. */
function DensityToggle({ value, onChange, className }) {
	const ctx = useOptionalTheme();
	const density = value ?? ctx?.density ?? "compact";
	const set = onChange ?? ctx?.setDensity ?? (() => {});
	return /* @__PURE__ */ jsx(SegmentedControl$1, {
		label: "Density",
		value: density,
		onChange: set,
		options: DENSITIES.map((d) => ({
			value: d,
			label: DENSITY_LABEL[d]
		})),
		className
	});
}
/** Colour a {@link ColorField} starts at when neither `value` nor `defaultValue` is given. */
const COLOR_FIELD_DEFAULT = {
	l: .55,
	c: .2,
	h: 265
};
/** A swatch that opens the native picker, plus a text box (hex, rgb(), oklch()); Enter or blur commits, bad text is flagged. */
function ColorField({ value: valueProp, defaultValue = COLOR_FIELD_DEFAULT, onChange: onChangeProp, label, format = "oklch", className, classNames, id }) {
	const [value, onChange] = useControllable(valueProp, defaultValue, onChangeProp);
	const printed = format === "hex" ? formatHex(value) : formatOklch(value);
	const [text, setText] = useState(printed);
	const [invalid, setInvalid] = useState(false);
	useEffect(() => {
		setText(printed);
		setInvalid(false);
	}, [printed]);
	const commit = () => {
		const parsed = parseColor(text);
		if (!parsed) return setInvalid(true);
		setInvalid(false);
		onChange(parsed);
	};
	return /* @__PURE__ */ jsxs(InputGroup, {
		"data-slot": "color-field",
		"data-invalid": invalid || void 0,
		className: cn("h-7 rounded-md bg-background", classNames?.root, className),
		children: [/* @__PURE__ */ jsx(InputGroupAddon, {
			className: "py-0 pr-0 pl-1",
			children: /* @__PURE__ */ jsxs("label", {
				className: cn("relative size-5 shrink-0 cursor-pointer overflow-hidden rounded-[calc(var(--radius)*0.5)] border shadow-xs", classNames?.swatch),
				style: { background: formatOklch({
					...value,
					alpha: 1
				}) },
				children: [/* @__PURE__ */ jsxs("span", {
					className: "sr-only",
					children: [label, " picker"]
				}), /* @__PURE__ */ jsx("input", {
					type: "color",
					value: formatHex(value),
					onChange: (e) => {
						const parsed = parseColor(e.target.value);
						if (parsed) onChange(parsed);
					},
					className: "absolute inset-0 size-full cursor-pointer opacity-0"
				})]
			})
		}), /* @__PURE__ */ jsx(InputGroupInput, {
			id,
			"aria-label": label,
			"aria-invalid": invalid || void 0,
			spellCheck: false,
			value: text,
			onChange: (e) => setText(e.target.value),
			onBlur: commit,
			onKeyDown: (e) => {
				if (e.key === "Enter") commit();
				if (e.key === "Escape") setText(printed);
			},
			className: cn("h-full px-1.5 font-mono text-[12px] tabular-nums md:text-[12px]", classNames?.input)
		})]
	});
}
//#endregion
export { ColorField, DensityToggle, ModeToggle, SegmentedControl$1 as SegmentedControl };
