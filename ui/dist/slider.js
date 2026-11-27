"use client";
import { cn } from "./utils.js";
import { Slider as Slider$1 } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { decimalPrecision, valuesToPercents } from "@kitora/primitives/core";
//#region src/slider.tsx
/** `base` joined with the caller's className, keeping a state function a function. */
function partClass(base, className) {
	return typeof className === "function" ? (state) => cn(base, className(state)) : cn(base, className);
}
/** The thumb's size, the same expression the thumb's own `size-[…]` class reads: marks need it to sit under an edge-aligned thumb. */
const THUMB_SIZE = "var(--dk-slider-thumb,calc(var(--spacing)*3))";
const SliderStyleContext = /* @__PURE__ */ React.createContext({ thumbAlignment: "edge" });
/** The index of the thumb a `SliderThumbValue` sits in (set by `SliderThumb`). */
const SliderThumbIndexContext = /* @__PURE__ */ React.createContext(0);
/** Inside a ui `SliderThumb`: which thumb it is (0 for a single slider, 0 or 1 for a range), for a value label or a part of your own. */
function useSliderThumbIndex() {
	return React.useContext(SliderThumbIndexContext);
}
/** Inside a ui `SliderRoot`: how the thumbs sit on the track (`edge` or `center`), which marks of your own need to line up with them. */
function useSliderThumbAlignment() {
	return React.useContext(SliderStyleContext).thumbAlignment;
}
/**
* The slider's root. Thumbs are edge-aligned by default (Kitora's look: a thumb never pokes out of the
* control at either end); `thumbAlignment="center"` puts the thumb's centre on the value, and `SliderMarks`
* follows whichever is set.
*/
function SliderRoot({ className, thumbAlignment = "edge", ...props }) {
	const style = React.useMemo(() => ({ thumbAlignment }), [thumbAlignment]);
	return /* @__PURE__ */ jsx(SliderStyleContext.Provider, {
		value: style,
		children: /* @__PURE__ */ jsx(Slider$1.Root, {
			className: partClass("data-horizontal:w-full data-vertical:h-full", className),
			"data-slot": "slider",
			thumbAlignment,
			...props
		})
	});
}
/** A visible name for the slider: names the thumbs' inputs and focuses the thumb when pressed (one thumb). */
function SliderLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(Slider$1.Label, {
		"data-slot": "slider-label",
		className: partClass("text-sm leading-none font-medium select-none data-disabled:opacity-50", className),
		...props
	});
}
/** The current value as text ("a – b" for a range, or `children(formattedValues, values)`), in an `<output>`. */
function SliderValue({ className, ...props }) {
	return /* @__PURE__ */ jsx(Slider$1.Value, {
		"data-slot": "slider-value",
		className: partClass("text-sm text-muted-foreground tabular-nums data-disabled:opacity-50", className),
		...props
	});
}
/** The area that takes pointer presses; holds the track, the marks and the thumbs. */
function SliderControl({ className, ...props }) {
	return /* @__PURE__ */ jsx(Slider$1.Control, {
		className: partClass("relative flex w-full touch-none items-center select-none data-disabled:opacity-50 data-vertical:h-full data-vertical:min-h-40 data-vertical:w-auto data-vertical:flex-col", className),
		...props
	});
}
/** The rounded track the thumbs move along; goes in `SliderControl` around `SliderRange`. */
function SliderTrack({ className, ...props }) {
	return /* @__PURE__ */ jsx(Slider$1.Track, {
		"data-slot": "slider-track",
		className: partClass("relative grow overflow-hidden rounded-full bg-[color:var(--dk-slider-track-bg,var(--muted))] select-none data-horizontal:h-[var(--dk-slider-track,calc(var(--spacing)*1))] data-horizontal:w-full data-vertical:h-full data-vertical:w-[var(--dk-slider-track,calc(var(--spacing)*1))]", className),
		...props
	});
}
/** The filled part of the track: from the start to the value, or between a range's two ends. */
function SliderRange({ className, ...props }) {
	return /* @__PURE__ */ jsx(Slider$1.Indicator, {
		"data-slot": "slider-range",
		className: partClass("bg-[color:var(--dk-slider-range,var(--primary))] select-none data-horizontal:h-full data-vertical:w-full", className),
		...props
	});
}
/**
* One handle. Pass `index` for every thumb of a range (the preset does): a `SliderThumbValue` inside reads it to
* show this thumb's value. Children render inside the thumb, before its hidden range input.
*/
function SliderThumb({ className, index, ...props }) {
	return /* @__PURE__ */ jsx(SliderThumbIndexContext.Provider, {
		value: index ?? 0,
		children: /* @__PURE__ */ jsx(Slider$1.Thumb, {
			"data-slot": "slider-thumb",
			index,
			className: partClass("relative block size-[var(--dk-slider-thumb,calc(var(--spacing)*3))] shrink-0 rounded-full border border-[color:var(--dk-slider-thumb-border,var(--ring))] bg-[color:var(--dk-slider-thumb-bg,white)] shadow-[shadow:var(--dk-slider-thumb-shadow,0_0_#0000)] ring-[color:var(--dk-slider-ring,var(--ring))] transition-[color,box-shadow] select-none after:absolute after:-inset-2 hover:ring-[length:var(--dk-slider-ring-w,3px)] hover:ring-offset-[length:var(--dk-slider-ring-offset,0px)] hover:ring-offset-background has-focus-visible:ring-offset-[length:var(--dk-slider-ring-offset,0px)] has-focus-visible:ring-offset-background active:ring-offset-[length:var(--dk-slider-ring-offset,0px)] active:ring-offset-background has-focus-visible:border-[color:var(--dk-slider-focus-border,var(--ring))] has-focus-visible:ring-[length:var(--dk-slider-ring-w,3px)] focus-visible:outline-hidden active:ring-[length:var(--dk-slider-ring-w,3px)] disabled:pointer-events-none disabled:opacity-50", className),
			...props
		})
	});
}
/**
* A bubble with the thumb's formatted value (the root's `format` and `locale`), placed above a horizontal thumb
* and beside a vertical one. Put it inside a `SliderThumb`. It is `aria-hidden`: the thumb's input already
* announces the value through `aria-valuetext`. While dragging only the dragged thumb's bubble shows
* (`data-dragging` on the bubble), so a range does not light up both ends.
*/
function SliderThumbValue({ show = "active", className, children }) {
	const index = React.useContext(SliderThumbIndexContext);
	return /* @__PURE__ */ jsx(Slider$1.Value, {
		render: (props, state) => /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-slot": "slider-thumb-value",
			"data-show": show,
			"data-orientation": state.orientation,
			"data-dragging": state.dragging && state.activeThumbIndex === index ? "" : void 0,
			className: cn("pointer-events-none absolute z-10 rounded-md bg-foreground px-1.5 py-0.5 text-xs font-medium whitespace-nowrap text-background tabular-nums opacity-0 transition-opacity motion-reduce:transition-none data-dragging:opacity-100 data-[show=always]:opacity-100 data-horizontal:bottom-full data-horizontal:left-1/2 data-horizontal:mb-2 data-horizontal:-translate-x-1/2 data-vertical:start-full data-vertical:top-1/2 data-vertical:ms-2 data-vertical:-translate-y-1/2 [[data-slot=slider-thumb]:has(:focus-visible)>&]:opacity-100 [[data-slot=slider-thumb]:hover>&]:opacity-100", className),
			children: props.children
		}),
		children: (formatted, values) => {
			const value = values[index] ?? 0;
			return children ? children(formatted[index] ?? String(value), value) : formatted[index] || value;
		}
	});
}
/** Ticks from `min` to `max` every `step`, rounded to the step's precision so 0.1 steps stay 0.3, not 0.30000000000000004. */
function stepMarks(min, max, step) {
	if (!(step > 0) || !(max > min)) return [];
	const precision = Math.max(decimalPrecision(step), decimalPrecision(min));
	const count = Math.floor((max - min) / step + 1e-9);
	return Array.from({ length: count + 1 }, (_, i) => ({ value: Number((min + i * step).toFixed(precision)) }));
}
/**
* Tick marks along the track, with optional labels under a horizontal track and beside a vertical one. Put it in
* `SliderControl` before the thumbs (so a thumb paints over a tick). Each mark has `data-value` and, when it lies in
* the filled range (start to the value, or between a range's ends), `data-in-range`. Positions come from the
* primitives' `valuesToPercents`; with edge-aligned thumbs (the default) a mark sits where a thumb's centre would be
* at that value. Horizontal marks are placed with `inset-inline-start`, so they mirror in right-to-left text the way
* the thumbs do; vertical marks grow upward from the bottom. Pressing a mark or its label is a press on the track.
* The marks are `aria-hidden`; if a label means more than its number, say it in `getAriaValueText`.
*/
function SliderMarks({ marks, step, className, tickClassName, labelClassName }) {
	const { thumbAlignment } = React.useContext(SliderStyleContext);
	return /* @__PURE__ */ jsx(Slider$1.Value, { render: (_props, state) => {
		const { min, max, values, orientation } = state;
		const vertical = orientation === "vertical";
		const list = marks ? marks.map((mark) => typeof mark === "number" ? { value: mark } : mark) : stepMarks(min, max, step ?? state.step);
		const percents = valuesToPercents(list.map((mark) => mark.value), min, max);
		const low = values.length > 1 ? values[0] ?? min : min;
		const high = values[values.length - 1] ?? min;
		return /* @__PURE__ */ jsx("div", {
			"aria-hidden": "true",
			"data-slot": "slider-marks",
			"data-orientation": orientation,
			className: cn("absolute inset-0", className),
			children: list.map((mark, i) => {
				const percent = percents[i] ?? 0;
				const position = thumbAlignment === "center" ? `${percent}%` : `calc(${THUMB_SIZE} / 2 + (100% - ${THUMB_SIZE}) * ${percent / 100})`;
				const inRange = mark.value >= low && mark.value <= high;
				return /* @__PURE__ */ jsxs("div", {
					"data-slot": "slider-mark",
					"data-value": mark.value,
					"data-in-range": inRange ? "" : void 0,
					"data-orientation": orientation,
					style: vertical ? { bottom: position } : { insetInlineStart: position },
					className: "group/mark absolute flex size-0 items-center justify-center data-horizontal:top-1/2 data-vertical:start-1/2",
					children: [/* @__PURE__ */ jsx("span", {
						"data-slot": "slider-mark-tick",
						className: cn("size-1 shrink-0 rounded-full bg-muted-foreground/50 group-data-in-range/mark:bg-background/80", tickClassName)
					}), mark.label != null && /* @__PURE__ */ jsx("span", {
						"data-slot": "slider-mark-label",
						className: cn("absolute text-xs whitespace-nowrap text-muted-foreground group-data-in-range/mark:text-foreground group-data-horizontal/mark:top-3 group-data-horizontal/mark:left-1/2 group-data-horizontal/mark:-translate-x-1/2 group-data-vertical/mark:start-3 group-data-vertical/mark:top-1/2 group-data-vertical/mark:-translate-y-1/2", labelClassName),
						children: mark.label
					})]
				}, `${mark.value}-${i}`);
			})
		});
	} });
}
/**
* A slider: track, filled range and one thumb per value (a number for one thumb, an array for a range, a 0–100 range when no value
* is given), with optional tick marks and value bubbles. The preset composed from `SliderRoot`, `SliderControl`, `SliderTrack`,
* `SliderRange` and `SliderThumb`; name it with `aria-label`, `aria-labelledby` or `getAriaLabel`, which reach every thumb.
*/
function Slider({ className, defaultValue, value, min = 0, max = 100, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, getAriaLabel, getAriaValueText, marks, showValue, ...props }) {
	const current = value ?? defaultValue;
	const _values = Array.isArray(current) ? current : typeof current === "number" ? [current] : [min, max];
	const labelled = Array.isArray(marks) && marks.some((mark) => typeof mark !== "number" && mark.label != null);
	return /* @__PURE__ */ jsx(SliderRoot, {
		className: labelled ? partClass("data-horizontal:pb-6", className) : className,
		defaultValue,
		value,
		min,
		max,
		...props,
		children: /* @__PURE__ */ jsxs(SliderControl, { children: [
			/* @__PURE__ */ jsx(SliderTrack, { children: /* @__PURE__ */ jsx(SliderRange, {}) }),
			marks != null && /* @__PURE__ */ jsx(SliderMarks, { marks: marks === "step" ? void 0 : marks }),
			Array.from({ length: _values.length }, (_, index) => /* @__PURE__ */ jsx(SliderThumb, {
				index,
				"aria-label": ariaLabel,
				"aria-labelledby": ariaLabelledBy,
				getAriaLabel,
				getAriaValueText,
				children: showValue && /* @__PURE__ */ jsx(SliderThumbValue, { show: showValue })
			}, index))
		] })
	});
}
//#endregion
export { Slider, SliderControl, SliderRange as SliderIndicator, SliderRange, SliderLabel, SliderMarks, SliderRoot, SliderThumb, SliderThumbValue, SliderTrack, SliderValue, stepMarks, useSliderThumbAlignment, useSliderThumbIndex };
