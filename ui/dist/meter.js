"use client";
import { cn } from "./utils.js";
import { Meter as Meter$1 } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/meter.tsx
/**
* A meter: a scalar inside a known range (disk used, a strength, a battery), `role="meter"`. A bare number reads as a percentage;
* `format` and `locale` (`Intl.NumberFormat`) make it a unit, a currency or a compact number, and the same text is the
* `aria-valuetext`. For progress toward a goal (an upload, a task) use `Progress`. `Meter` draws the track and the
* indicator after the children; compose `MeterTrack` and `MeterIndicator` yourself for a different bar.
*/
function Meter({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(Meter$1.Root, {
		"data-slot": "meter",
		className: cn("flex flex-wrap gap-3", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(MeterTrack, { children: /* @__PURE__ */ jsx(MeterIndicator, {}) })]
	});
}
/** The bare meter root, with no track drawn for you: compose your own `MeterTrack` / `MeterIndicator` inside it. */
function MeterRoot({ className, ...props }) {
	return /* @__PURE__ */ jsx(Meter$1.Root, {
		"data-slot": "meter",
		className,
		...props
	});
}
/** The meter's bar background, full width; holds the `MeterIndicator`. */
function MeterTrack({ className, ...props }) {
	return /* @__PURE__ */ jsx(Meter$1.Track, {
		"data-slot": "meter-track",
		className: cn("relative flex h-[var(--dk-progress-h,calc(var(--spacing)*1))] w-full items-center overflow-x-hidden rounded-[var(--dk-progress-radius,calc(infinity*1px))] bg-[color:var(--dk-progress-track,var(--muted))] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[shadow:var(--dk-progress-shadow,0_0_#0000)]", className),
		...props
	});
}
/** The filled part of the meter's track, as wide as the value's share of the range. */
function MeterIndicator({ className, ...props }) {
	return /* @__PURE__ */ jsx(Meter$1.Indicator, {
		"data-slot": "meter-indicator",
		className: cn("h-full bg-[color:var(--dk-progress-indicator,var(--primary))] bg-[image:var(--dk-progress-sheen,none)] transition-all", className),
		...props
	});
}
/** The meter's visible name; labels the meter for assistive tech. */
function MeterLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(Meter$1.Label, {
		"data-slot": "meter-label",
		className: cn("text-sm font-medium", className),
		...props
	});
}
/** The meter's formatted value as text, at the end of the label row. */
function MeterValue({ className, ...props }) {
	return /* @__PURE__ */ jsx(Meter$1.Value, {
		"data-slot": "meter-value",
		className: cn("ms-auto text-sm text-muted-foreground tabular-nums", className),
		...props
	});
}
//#endregion
export { Meter, MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue };
