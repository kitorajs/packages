"use client";
import { normalizeHex, parseColor, readableOn } from "../core/color.js";
import { usePickersMessages } from "./messages.js";
import { CHECKERBOARD_STYLE } from "./color-sliders.js";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
import { CheckIcon } from "lucide-react";
import { jsx } from "react/jsx-runtime";
import { useRoving } from "@kitora/keyboard/roving";
//#region src/ui/color-swatches.tsx
/** A neutral default palette: Tailwind's 500 shades plus black, white and grey. */
const DEFAULT_COLOR_SWATCHES = [
	{
		value: "#000000",
		label: "Black"
	},
	{
		value: "#71717a",
		label: "Grey"
	},
	{
		value: "#ffffff",
		label: "White"
	},
	{
		value: "#ef4444",
		label: "Red"
	},
	{
		value: "#f97316",
		label: "Orange"
	},
	{
		value: "#eab308",
		label: "Yellow"
	},
	{
		value: "#22c55e",
		label: "Green"
	},
	{
		value: "#14b8a6",
		label: "Teal"
	},
	{
		value: "#0ea5e9",
		label: "Sky"
	},
	{
		value: "#3b82f6",
		label: "Blue"
	},
	{
		value: "#8b5cf6",
		label: "Violet"
	},
	{
		value: "#ec4899",
		label: "Pink"
	}
];
const DEFAULT_COLUMNS = 8;
function resolve(list) {
	const out = [];
	for (const item of list) {
		const raw = typeof item === "string" ? item : item.value;
		const rgba = parseColor(raw);
		if (!rgba) continue;
		const hex = normalizeHex(raw) ?? raw;
		out.push({
			hex,
			label: (typeof item === "string" ? void 0 : item.label) ?? hex,
			check: readableOn(rgba)
		});
	}
	return out;
}
/** Preset colour grid with roving focus and toggle-button semantics; picking emits the swatch's canonical hex. */
function ColorSwatches({ swatches = DEFAULT_COLOR_SWATCHES, value, onChange, columns = DEFAULT_COLUMNS, label: labelProp, disabled, className }) {
	const msg = usePickersMessages();
	const label = labelProp ?? msg.swatches;
	const list = resolve(swatches);
	const current = normalizeHex(value);
	const selected = list.findIndex((s) => s.hex === current);
	const { ref } = useRoving({
		layout: "grid",
		columns,
		typeahead: false,
		initial: Math.max(0, selected)
	});
	if (list.length === 0) return null;
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "group",
		"aria-label": label,
		className: cn("grid gap-1", className),
		style: { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` },
		children: list.map((s, i) => {
			const pressed = i === selected;
			return /* @__PURE__ */ jsx(IconName, {
				label: s.label === s.hex ? s.hex : `${s.label} ${s.hex}`,
				children: /* @__PURE__ */ jsx("button", {
					type: "button",
					"data-swatch-index": i,
					"data-roving-item": "",
					"aria-pressed": pressed,
					"aria-label": s.label,
					disabled,
					onClick: () => onChange(s.hex),
					className: "relative aspect-square min-w-5 overflow-hidden rounded-md outline-none ring-1 ring-black/10 ring-inset transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 dark:ring-white/15",
					style: CHECKERBOARD_STYLE,
					children: /* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: "absolute inset-0 flex items-center justify-center rounded-md ring-1 ring-black/15 ring-inset dark:ring-white/15",
						style: { backgroundColor: s.hex },
						children: pressed ? /* @__PURE__ */ jsx(CheckIcon, {
							size: 12,
							color: s.check,
							strokeWidth: 2.25
						}) : null
					})
				})
			}, `${s.hex}-${i}`);
		})
	});
}
//#endregion
export { ColorSwatches, DEFAULT_COLOR_SWATCHES };
