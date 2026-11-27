"use client";
import { clamp, formatHex, hsvaToRgba } from "../core/color.js";
import { isRtl } from "../dom/rtl.js";
import { usePickersMessages } from "./messages.js";
import { useRef } from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
//#region src/ui/color-sliders.tsx
/** Keyboard step multiplier with Shift or PageUp/PageDown. */
const BIG_STEP = 10;
const PERCENT = 100;
const MAX_HUE = 360;
/** A checkerboard behind translucent colours (alpha slider, swatches, previews). */
const CHECKERBOARD_STYLE = {
	backgroundImage: "repeating-conic-gradient(#d4d4d8 0% 25%, #ffffff 0% 50%)",
	backgroundSize: "8px 8px"
};
/** The thumb's drawn dot: a 14px disc with a white rim. */
const THUMB_DOT = "size-3.5 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_1px_3px_rgb(0_0_0/0.3)]";
const THUMB = `pointer-events-none absolute ${THUMB_DOT} outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background`;
/**
* A track slider's thumb: a 24px target (WCAG 2.5.8) around the same dot, which keeps the focus ring. Pressing in the
* target moves the thumb as pressing the track does (the press reaches the track's handler).
*/
const TRACK_THUMB_TARGET = "group/thumb absolute top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full outline-none rtl:translate-x-1/2";
const TRACK_THUMB_DOT = `${THUMB_DOT} group-focus-visible/thumb:ring-2 group-focus-visible/thumb:ring-ring group-focus-visible/thumb:ring-offset-1 group-focus-visible/thumb:ring-offset-background`;
/** Fractions 0–1 of a pointer inside `el`, x measured from the inline start. */
function pointerFraction(el, e) {
	const rect = el.getBoundingClientRect();
	const x = rect.width ? clamp((e.clientX - rect.left) / rect.width, 0, 1) : 0;
	const y = rect.height ? clamp((e.clientY - rect.top) / rect.height, 0, 1) : 0;
	return {
		x: isRtl(el) ? 1 - x : x,
		y
	};
}
/** Pointer-capture drag on a track: calls `onMove` with inline-start-relative fractions on down and every move. */
function useDrag(onMove, focusTarget) {
	const onPointerDown = (e) => {
		if (e.button !== 0) return;
		e.preventDefault();
		e.currentTarget.setPointerCapture(e.pointerId);
		focusTarget()?.focus({ preventScroll: true });
		onMove(pointerFraction(e.currentTarget, e));
	};
	const onPointerMove = (e) => {
		if (e.currentTarget.hasPointerCapture(e.pointerId)) onMove(pointerFraction(e.currentTarget, e));
	};
	return {
		onPointerDown,
		onPointerMove
	};
}
/**
* Horizontal/vertical deltas for an arrow or paging key (inline axis flipped under RTL), or null when the key is not ours.
* Value stepping on a `role="slider"` thumb, not list navigation, so it stays here rather than on the keyboard kit's
* roving list; `@kitora/ui`'s Slider is 1D only and the 2D area shares this table with the hue and alpha sliders.
*/
function keyDelta(e) {
	const step = e.shiftKey ? BIG_STEP : 1;
	const inline = isRtl(e.currentTarget) ? -1 : 1;
	switch (e.key) {
		case "ArrowRight": return {
			dx: step * inline,
			dy: 0
		};
		case "ArrowLeft": return {
			dx: -step * inline,
			dy: 0
		};
		case "ArrowUp": return {
			dx: 0,
			dy: step
		};
		case "ArrowDown": return {
			dx: 0,
			dy: -step
		};
		case "PageUp": return {
			dx: 0,
			dy: BIG_STEP
		};
		case "PageDown": return {
			dx: 0,
			dy: -10
		};
		case "Home": return {
			dx: 0,
			dy: 0,
			edge: "min"
		};
		case "End": return {
			dx: 0,
			dy: 0,
			edge: "max"
		};
		default: return null;
	}
}
/**
* The 2D saturation (inline axis) × brightness (block axis) area for the current hue. One focusable
* thumb with `role="slider"`: Left/Right change saturation, Up/Down brightness, and its value text
* names both, so a screen reader hears the whole position on every step.
*/
function ColorArea({ value, onChange, label: labelProp, disabled, className }) {
	const msg = usePickersMessages();
	const label = labelProp ?? msg.colour;
	const thumb = useRef(null);
	const set = (s, v) => onChange({
		...value,
		s: clamp(s, 0, PERCENT),
		v: clamp(v, 0, PERCENT)
	});
	const drag = useDrag(({ x, y }) => set(x * PERCENT, (1 - y) * PERCENT), () => thumb.current);
	const onKeyDown = (e) => {
		const d = keyDelta(e);
		if (!d) return;
		e.preventDefault();
		if (d.edge === "min") set(0, value.v);
		else if (d.edge === "max") set(PERCENT, value.v);
		else set(Math.round(value.s) + d.dx, Math.round(value.v) + d.dy);
	};
	const s = Math.round(value.s);
	const v = Math.round(value.v);
	return /* @__PURE__ */ jsxs("div", {
		...disabled ? {} : drag,
		className: cn("relative h-36 w-full touch-none select-none rounded-md", disabled ? "opacity-50" : "cursor-crosshair", className),
		style: { backgroundColor: `hsl(${value.h} 100% 50%)` },
		children: [
			/* @__PURE__ */ jsx("div", {
				"aria-hidden": true,
				className: "absolute inset-0 rounded-md bg-linear-to-r from-white to-transparent rtl:bg-linear-to-l"
			}),
			/* @__PURE__ */ jsx("div", {
				"aria-hidden": true,
				className: "absolute inset-0 rounded-md bg-linear-to-t from-black to-transparent"
			}),
			/* @__PURE__ */ jsx("div", {
				"aria-hidden": true,
				className: "absolute inset-0 rounded-md ring-1 ring-black/10 ring-inset dark:ring-white/10"
			}),
			/* @__PURE__ */ jsx("div", {
				ref: thumb,
				role: "slider",
				tabIndex: disabled ? -1 : 0,
				"aria-label": label,
				"aria-roledescription": "2D slider",
				"aria-orientation": "horizontal",
				"aria-valuemin": 0,
				"aria-valuemax": PERCENT,
				"aria-valuenow": s,
				"aria-valuetext": `Saturation ${s}%, brightness ${v}%`,
				"aria-disabled": disabled || void 0,
				onKeyDown: disabled ? void 0 : onKeyDown,
				className: cn(THUMB, "-translate-x-1/2 -translate-y-1/2 rtl:translate-x-1/2"),
				style: {
					insetInlineStart: `${value.s}%`,
					top: `${PERCENT - value.v}%`,
					backgroundColor: formatHex({
						...hsvaToRgba(value),
						a: 1
					})
				}
			})
		]
	});
}
/** One horizontal slider from 0 to `max` with a painted track: the shared body of the hue and alpha sliders. */
function TrackSlider({ value, max, label, valueText, onChange, disabled, className, track, thumbColor }) {
	const thumb = useRef(null);
	const set = (n) => onChange(clamp(n, 0, max));
	const drag = useDrag(({ x }) => set(x * max), () => thumb.current);
	const onKeyDown = (e) => {
		const d = keyDelta(e);
		if (!d) return;
		e.preventDefault();
		if (d.edge === "min") set(0);
		else if (d.edge === "max") set(max);
		else set(Math.round(value) + d.dx + d.dy);
	};
	return /* @__PURE__ */ jsxs("div", {
		...disabled ? {} : drag,
		className: cn("relative h-3 w-full touch-none select-none rounded-full", disabled ? "opacity-50" : "cursor-pointer", className),
		children: [
			track,
			/* @__PURE__ */ jsx("div", {
				"aria-hidden": true,
				className: "absolute inset-0 rounded-full ring-1 ring-black/10 ring-inset dark:ring-white/10"
			}),
			/* @__PURE__ */ jsx("div", {
				ref: thumb,
				role: "slider",
				tabIndex: disabled ? -1 : 0,
				"aria-label": label,
				"aria-orientation": "horizontal",
				"aria-valuemin": 0,
				"aria-valuemax": max,
				"aria-valuenow": Math.round(value),
				"aria-valuetext": valueText,
				"aria-disabled": disabled || void 0,
				onKeyDown: disabled ? void 0 : onKeyDown,
				className: TRACK_THUMB_TARGET,
				style: { insetInlineStart: `${value / max * PERCENT}%` },
				children: /* @__PURE__ */ jsx("span", {
					"aria-hidden": true,
					className: TRACK_THUMB_DOT,
					style: { backgroundColor: thumbColor }
				})
			})
		]
	});
}
/** The hue rainbow, 0–360°; only `h` changes, so saturation and brightness stay where the area left them. */
function HueSlider({ value, onChange, label: labelProp, disabled, className }) {
	const msg = usePickersMessages();
	const label = labelProp ?? msg.hue;
	const h = Math.round(value.h);
	return /* @__PURE__ */ jsx(TrackSlider, {
		value: value.h,
		max: MAX_HUE,
		label,
		valueText: `${h}°`,
		disabled,
		className,
		onChange: (n) => onChange({
			...value,
			h: n
		}),
		thumbColor: `hsl(${value.h} 100% 50%)`,
		track: /* @__PURE__ */ jsx("div", {
			"aria-hidden": true,
			className: "absolute inset-0 rounded-full bg-[linear-gradient(to_right,#f00_0%,#ff0_17%,#0f0_33%,#0ff_50%,#00f_67%,#f0f_83%,#f00_100%)] rtl:-scale-x-100"
		})
	});
}
/** Opacity 0–100% over a checkerboard, the track fading from transparent to the current colour. */
function AlphaSlider({ value, onChange, label: labelProp, disabled, className }) {
	const msg = usePickersMessages();
	const label = labelProp ?? msg.opacity;
	const opaque = formatHex({
		...hsvaToRgba(value),
		a: 1
	});
	const pct = value.a * PERCENT;
	return /* @__PURE__ */ jsx(TrackSlider, {
		value: pct,
		max: PERCENT,
		label,
		valueText: `${Math.round(pct)}%`,
		disabled,
		className,
		onChange: (n) => onChange({
			...value,
			a: n / PERCENT
		}),
		thumbColor: formatHex(hsvaToRgba(value)),
		track: /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx("div", {
			"aria-hidden": true,
			className: "absolute inset-0 rounded-full",
			style: CHECKERBOARD_STYLE
		}), /* @__PURE__ */ jsx("div", {
			"aria-hidden": true,
			className: "absolute inset-0 rounded-full rtl:-scale-x-100",
			style: { backgroundImage: `linear-gradient(to right, transparent, ${opaque})` }
		})] })
	});
}
//#endregion
export { AlphaSlider, CHECKERBOARD_STYLE, ColorArea, HueSlider };
