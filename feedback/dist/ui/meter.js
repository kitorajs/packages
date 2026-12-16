"use client";
import { meterState, percentMeterFormat } from "../core/meter.js";
import { LINEAR_PROGRESS_SIZES, PROGRESS_TONE_BAR, PROGRESS_TONE_STROKE, ringGeometry } from "./progress.js";
import { createContext, useContext } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { MeterIndicator, MeterLabel, MeterRoot, MeterTrack, MeterValue } from "@kitora/ui/meter";
//#region src/ui/meter.tsx
/** The tone each zone paints with; pass `tones` to change any of them. */
const DEFAULT_METER_TONES = {
	optimum: "success",
	suboptimal: "warning",
	critical: "error"
};
const MeterContext = /* @__PURE__ */ createContext(null);
/** The meter a part is inside; parts throw outside `Meter.Root`, where they have nothing to draw. */
function useMeter() {
	const v = useContext(MeterContext);
	if (!v) throw new Error("Meter parts must be inside <Meter.Root>.");
	return v;
}
function Root({ value, min, max, low, high, optimum, format = percentMeterFormat, tones, size = "md", "aria-label": ariaLabel, className, classNames = {}, style, children }) {
	const state = meterState({
		value,
		min,
		max,
		low,
		high,
		optimum
	});
	const tone = {
		...DEFAULT_METER_TONES,
		...tones
	}[state.zone];
	const text = format(state);
	const ctx = {
		state,
		text,
		tone,
		size,
		classNames
	};
	return /* @__PURE__ */ jsx(MeterContext.Provider, {
		value: ctx,
		children: /* @__PURE__ */ jsx(MeterRoot, {
			value: state.value,
			min: state.min,
			max: state.max,
			getAriaValueText: () => text,
			"aria-label": ariaLabel,
			"data-part": "meter",
			"data-zone": state.zone,
			"data-tone": tone,
			className: cn("grid w-full grid-cols-[1fr_auto] items-baseline gap-x-2 gap-y-1 text-[12px]", classNames.root, className),
			style,
			children
		})
	});
}
function Label({ className, children }) {
	const { classNames } = useMeter();
	return /* @__PURE__ */ jsx(MeterLabel, {
		"data-part": "label",
		className: cn("min-w-0 text-[12px] font-normal text-foreground", classNames.label, className),
		children: /* @__PURE__ */ jsx(TruncatedText, {
			className: "block",
			children
		})
	});
}
function Value({ className, children }) {
	const { state, text, classNames } = useMeter();
	return /* @__PURE__ */ jsx(MeterValue, {
		"data-part": "value",
		className: cn("ms-0 justify-self-end text-[12px] font-normal text-muted-foreground tabular-nums", classNames.value, className),
		children: () => children ? children(state, text) : text
	});
}
function Track({ className, children }) {
	const { size, classNames } = useMeter();
	return /* @__PURE__ */ jsx(MeterTrack, {
		"data-part": "track",
		className: cn("relative col-span-full block w-full overflow-hidden rounded-[var(--dk-progress-radius,calc(infinity*1px))] bg-[color:var(--dk-progress-track,var(--muted))]", LINEAR_PROGRESS_SIZES[size], classNames.track, className),
		children
	});
}
function Indicator({ className, style }) {
	const { state, tone, classNames } = useMeter();
	return /* @__PURE__ */ jsx(MeterIndicator, {
		"data-part": "indicator",
		"data-zone": state.zone,
		className: cn("absolute inset-y-0 start-0 rounded-[var(--dk-progress-radius,calc(infinity*1px))] transition-[width,background-color] duration-300 ease-out motion-reduce:transition-none", PROGRESS_TONE_BAR[tone], classNames.indicator, className),
		style
	});
}
/** How many of `count` cells a meter at `percent` fills: any value above the minimum lights at least one, only the maximum lights all. */
function filledSegments(percent, count) {
	const cells = Math.max(0, Math.floor(count));
	return Math.min(cells, Math.max(0, Math.ceil(percent / 100 * cells)));
}
/** The meter drawn as `count` cells instead of one bar; hidden from assistive tech (the root already says the value). */
function Segments({ count, className, segmentClassName }) {
	const { state, tone, size, classNames } = useMeter();
	const filled = filledSegments(state.percent, count);
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		"data-part": "segments",
		"data-zone": state.zone,
		className: cn("col-span-full flex w-full gap-1", classNames.track, className),
		children: Array.from({ length: Math.max(0, Math.floor(count)) }, (_, i) => /* @__PURE__ */ jsx("span", {
			"data-part": "segment",
			"data-filled": i < filled ? "" : void 0,
			className: cn("flex-1 rounded-[var(--dk-progress-radius,calc(infinity*1px))] transition-[background-color] duration-300 ease-out motion-reduce:transition-none", LINEAR_PROGRESS_SIZES[size], i < filled ? PROGRESS_TONE_BAR[tone] : "bg-[color:var(--dk-progress-track,var(--muted))]", segmentClassName)
		}, i))
	});
}
/** The meter drawn as a ring; the middle text is hidden from assistive tech (the root already carries it as aria-valuetext). */
function Ring({ size = 56, thickness = 6, showValue = true, children, className }) {
	const { state, text, tone, classNames } = useMeter();
	const { arc, dash } = ringGeometry(size, thickness, state.percent);
	return /* @__PURE__ */ jsxs("span", {
		"data-part": "ring",
		"data-zone": state.zone,
		className: cn("relative col-span-full inline-grid shrink-0 place-items-center justify-self-start", className),
		style: {
			width: size,
			height: size
		},
		children: [/* @__PURE__ */ jsxs("svg", {
			width: size,
			height: size,
			viewBox: `0 0 ${size} ${size}`,
			className: "-rotate-90",
			"aria-hidden": true,
			children: [/* @__PURE__ */ jsx("circle", {
				...arc,
				"data-part": "track",
				className: cn("stroke-[color:var(--dk-progress-track,var(--muted))]", classNames.track)
			}), /* @__PURE__ */ jsx(MeterIndicator, {
				render: /* @__PURE__ */ jsx("circle", {
					...arc,
					...dash
				}),
				"data-part": "indicator",
				"data-zone": state.zone,
				className: cn("h-auto bg-transparent bg-none transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none", PROGRESS_TONE_STROKE[tone], classNames.indicator)
			})]
		}), showValue ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			"data-part": "value",
			className: cn("absolute text-[11px] font-medium text-foreground tabular-nums", classNames.value),
			children: children ? children(state, text) : text
		}) : null]
	});
}
/** The preset: label, value and bar, built only from the public parts (`Meter.Root` … `Meter.Indicator`). */
function MeterPreset({ label, showValue = true, ...root }) {
	return /* @__PURE__ */ jsxs(Root, {
		...root,
		children: [
			label !== void 0 ? /* @__PURE__ */ jsx(Label, { children: label }) : /* @__PURE__ */ jsx("span", {}),
			showValue ? /* @__PURE__ */ jsx(Value, {}) : null,
			/* @__PURE__ */ jsx(Track, { children: /* @__PURE__ */ jsx(Indicator, {}) })
		]
	});
}
/** `<Meter>` is the preset; `Meter.Root`, `.Label`, `.Value`, `.Track` and `.Indicator` are the parts it is built from, `.Segments` draws the bar as cells and `.Ring` as an arc. */
const Meter = /* @__PURE__ */ Object.assign(MeterPreset, {
	Root,
	Label,
	Value,
	Track,
	Indicator,
	Segments,
	Ring
});
//#endregion
export { DEFAULT_METER_TONES, Meter, filledSegments, useMeter };
