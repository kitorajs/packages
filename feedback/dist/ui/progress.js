"use client";
import { progressPercent } from "../core/progress.js";
import { Children, Fragment, createContext, isValidElement, useContext } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { ProgressIndicator, ProgressRoot, ProgressValue } from "@kitora/ui/progress";
import { Skeleton } from "@kitora/ui/skeleton";
import { arcGeometry } from "@kitora/charts/core";
//#region src/ui/progress.tsx
/** The fill colour per tone, shared by the linear bar and the Meter's indicator. */
const PROGRESS_TONE_BAR = {
	default: "bg-primary",
	info: "bg-sky-500",
	success: "bg-emerald-500",
	warning: "bg-amber-500",
	error: "bg-red-500"
};
/** The arc colour per tone, shared by `CircularProgress` and `Meter.Ring`. */
const PROGRESS_TONE_STROKE = {
	default: "stroke-primary",
	info: "stroke-sky-500",
	success: "stroke-emerald-500",
	warning: "stroke-amber-500",
	error: "stroke-red-500"
};
/** Track heights per size, shared by the linear bar and the Meter's track. */
const LINEAR_PROGRESS_SIZES = {
	xs: "h-0.5",
	sm: "h-1",
	md: "h-1.5",
	lg: "h-2.5"
};
/** A horizontal progress bar: determinate with an optional buffer, or an indeterminate sweep when `value` is omitted. */
function LinearProgress({ value, min = 0, max = 100, buffer, tone = "default", size = "sm", label, showValue = false, valueText, className, classNames = {} }) {
	const indeterminate = value === void 0;
	const pct = indeterminate ? 0 : progressPercent(value, min, max);
	const text = valueText ?? `${Math.round(pct)}%`;
	return /* @__PURE__ */ jsxs("div", {
		"data-part": "progress",
		"data-state": indeterminate ? "indeterminate" : pct >= 100 ? "complete" : "loading",
		"data-tone": tone,
		className: cn("w-full text-[12px]", classNames.root, className),
		children: [label && showValue ? /* @__PURE__ */ jsxs("div", {
			className: "mb-1 flex justify-between gap-2",
			children: [/* @__PURE__ */ jsx(TruncatedText, {
				"data-part": "label",
				className: cn("text-foreground", classNames.label),
				children: label
			}), !indeterminate ? /* @__PURE__ */ jsx("span", {
				"data-part": "value",
				className: cn("text-muted-foreground tabular-nums", classNames.value),
				children: text
			}) : null]
		}) : null, /* @__PURE__ */ jsxs(ProgressRoot, {
			value: indeterminate ? null : value,
			min,
			max,
			"aria-label": label,
			getAriaValueText: indeterminate ? void 0 : () => text,
			"data-part": "track",
			className: cn("relative w-full overflow-hidden rounded-[var(--dk-progress-radius,calc(infinity*1px))] bg-[color:var(--dk-progress-track,var(--muted))] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[shadow:var(--dk-progress-shadow,0_0_#0000)]", LINEAR_PROGRESS_SIZES[size], classNames.track),
			children: [buffer !== void 0 && !indeterminate ? /* @__PURE__ */ jsx("div", {
				"data-part": "buffer",
				className: cn("absolute inset-y-0 start-0 opacity-30 transition-[width] duration-300", PROGRESS_TONE_BAR[tone], classNames.buffer),
				style: { width: `${progressPercent(buffer, min, max)}%` }
			}) : null, indeterminate ? /* @__PURE__ */ jsx(ProgressIndicator, {
				"data-part": "bar",
				className: cn("absolute inset-y-0 start-0 h-auto w-2/5 rounded-[var(--dk-progress-radius,calc(infinity*1px))] transition-none", PROGRESS_TONE_BAR[tone], classNames.bar)
			}) : /* @__PURE__ */ jsx(ProgressIndicator, {
				"data-part": "bar",
				className: cn("absolute inset-y-0 start-0 h-auto rounded-[var(--dk-progress-radius,calc(infinity*1px))] transition-[width] duration-300 ease-out motion-reduce:transition-none", PROGRESS_TONE_BAR[tone], classNames.bar)
			})]
		})]
	});
}
const SectionContext = /* @__PURE__ */ createContext(null);
/** One coloured share of a `SectionedProgress.Root`'s track; only meaningful as a child of the root, which places it. */
function ProgressSection({ tone = "default", label, className }) {
	const place = useContext(SectionContext);
	if (!place) throw new Error("SectionedProgress.Section must be a child of <SectionedProgress.Root>.");
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		"data-part": "section",
		"data-tone": tone,
		"data-label": label,
		className: cn("absolute inset-y-0 transition-[width,inset-inline-start] duration-300 ease-out motion-reduce:transition-none", PROGRESS_TONE_BAR[tone], className),
		style: {
			insetInlineStart: `${place.start}%`,
			width: `${place.width}%`
		}
	});
}
/** The Section elements among `children` (fragments opened), in order. */
function sectionElements(children) {
	const out = [];
	Children.forEach(children, (child) => {
		if (!isValidElement(child)) return;
		if (child.type === Fragment) out.push(...sectionElements(child.props.children));
		else if (child.type === ProgressSection) out.push(child);
	});
	return out;
}
/** Places each section along a `min..max` track: its start is the sum of the ones before it; anything past the end is cut. */
function sectionPlacements(values, min = 0, max = 100) {
	const span = max - min;
	let at = 0;
	return values.map((v) => {
		const width = span > 0 ? Math.max(0, Math.min(100 - at, Math.max(0, v) / span * 100)) : 0;
		const place = {
			start: at,
			width
		};
		at += width;
		return place;
	});
}
/** The track of a sectioned progress bar: one `role="progressbar"` whose value is the sum of its `SectionedProgress.Section` children. */
function ProgressSectionsRoot({ min = 0, max = 100, size = "sm", label, showValue = false, valueText, showLegend = false, getAriaValueText, className, classNames = {}, children }) {
	const sections = sectionElements(children);
	const values = sections.map((el) => el.props.value);
	const places = sectionPlacements(values, min, max);
	const total = values.reduce((a, v) => a + Math.max(0, v), 0);
	const value = Math.min(max, min + total);
	const pct = progressPercent(value, min, max);
	const parts = sections.map((el, i) => ({
		label: el.props.label,
		value: el.props.value,
		percent: places[i]?.width ?? 0
	}));
	const totalText = valueText ?? `${Math.round(pct)}%`;
	const ariaText = getAriaValueText ? getAriaValueText(parts, value) : [...parts.filter((p) => p.label).map((p) => `${p.label} ${Math.round(p.percent)}%`), parts.some((p) => p.label) ? `${totalText} total` : totalText].join(", ");
	let index = 0;
	const placed = Children.map(children, function place(child) {
		if (!isValidElement(child)) return child;
		if (child.type === Fragment) return Children.map(child.props.children, place);
		if (child.type !== ProgressSection) return child;
		const at = places[index++];
		return /* @__PURE__ */ jsx(SectionContext.Provider, {
			value: at ?? {
				start: 0,
				width: 0
			},
			children: child
		});
	});
	return /* @__PURE__ */ jsxs("div", {
		"data-part": "progress",
		"data-sections": sections.length,
		"data-state": pct >= 100 ? "complete" : "loading",
		className: cn("w-full text-[12px]", classNames.root, className),
		children: [
			label && showValue ? /* @__PURE__ */ jsxs("div", {
				className: "mb-1 flex justify-between gap-2",
				children: [/* @__PURE__ */ jsx(TruncatedText, {
					"data-part": "label",
					className: cn("text-foreground", classNames.label),
					children: label
				}), /* @__PURE__ */ jsx("span", {
					"data-part": "value",
					className: cn("text-muted-foreground tabular-nums", classNames.value),
					children: totalText
				})]
			}) : null,
			/* @__PURE__ */ jsx(ProgressRoot, {
				value,
				min,
				max,
				"aria-label": label,
				getAriaValueText: () => ariaText,
				"data-part": "track",
				className: cn("relative w-full overflow-hidden rounded-[var(--dk-progress-radius,calc(infinity*1px))] bg-[color:var(--dk-progress-track,var(--muted))] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[shadow:var(--dk-progress-shadow,0_0_#0000)]", LINEAR_PROGRESS_SIZES[size], classNames.track),
				children: placed
			}),
			showLegend ? /* @__PURE__ */ jsx("ul", {
				"aria-hidden": true,
				"data-part": "legend",
				className: cn("mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-muted-foreground", classNames.legend),
				children: sections.map((el, i) => /* @__PURE__ */ jsxs("li", {
					"data-part": "legend-item",
					className: "inline-flex items-center gap-1.5",
					children: [
						/* @__PURE__ */ jsx("span", { className: cn("size-2 shrink-0 rounded-full", PROGRESS_TONE_BAR[el.props.tone ?? "default"]) }),
						/* @__PURE__ */ jsx("span", {
							className: "text-foreground",
							children: el.props.label
						}),
						/* @__PURE__ */ jsxs("span", {
							className: "tabular-nums",
							children: [Math.round(parts[i]?.percent ?? 0), "%"]
						})
					]
				}, i))
			}) : null
		]
	});
}
/**
* `SectionedProgress.Root` with `SectionedProgress.Section` children: a progress bar split into sections whose values add up to the root's value.
* `LinearProgress` stays the single-bar preset.
*/
const SectionedProgress = {
	Root: ProgressSectionsRoot,
	Section: ProgressSection
};
/**
* One ring drawing for `CircularProgress` and `Meter.Ring`, so a meter ring and a progress ring of the same size and thickness are the same
* picture: a circle of radius `(size - thickness) / 2` centred in a `size` box, painted by a dash of the circumference offset by the unpainted share. The svg is
* turned -90deg by the caller so the arc starts at 12 o'clock. Computed by `arcGeometry` from `@kitora/charts/core` with a full sweep, so a `GaugeChart` of the
* same size and thickness draws the same arc.
*/
function ringGeometry(size, thickness, percent) {
	const { cx, cy, r, strokeWidth, dash } = arcGeometry({
		size,
		thickness,
		fraction: percent / 100
	});
	return {
		arc: {
			cx,
			cy,
			r,
			fill: "none",
			strokeWidth
		},
		dash
	};
}
/**
* A ring on ui's `ProgressRoot`: the root is the primitive's `role="progressbar"` (aria-valuenow / min / max, aria-valuetext, `format`,
* `locale`, `data-progressing` / `data-complete` / `data-indeterminate`), the fill is its `ProgressIndicator` rendered as the svg arc, and the middle text is its
* `ProgressValue`. Indeterminate (no `value`) draws a spinning quarter arc instead, as it always did.
*/
function CircularProgress({ value, min = 0, max = 100, size = 40, thickness = 4, tone = "default", label, showValue = false, format, locale, getAriaValueText, children, className, classNames = {} }) {
	const indeterminate = value === void 0;
	const pct = indeterminate ? 25 : progressPercent(value, min, max);
	const { arc, dash } = ringGeometry(size, thickness, pct);
	const percentText = `${Math.round(pct)}%`;
	return /* @__PURE__ */ jsxs(ProgressRoot, {
		value: indeterminate ? null : value,
		min,
		max,
		format,
		locale,
		getAriaValueText: getAriaValueText ?? (format ? void 0 : (_formatted, v) => v === null ? "indeterminate progress" : percentText),
		"aria-label": label,
		"data-state": indeterminate ? "indeterminate" : pct >= 100 ? "complete" : "loading",
		"data-tone": tone,
		className: cn("relative inline-grid shrink-0 place-items-center", classNames.root, className),
		style: {
			width: size,
			height: size
		},
		children: [/* @__PURE__ */ jsxs("svg", {
			width: size,
			height: size,
			viewBox: `0 0 ${size} ${size}`,
			className: cn("-rotate-90", indeterminate && "animate-spin motion-reduce:animate-none"),
			"aria-hidden": true,
			children: [/* @__PURE__ */ jsx("circle", {
				...arc,
				"data-part": "track",
				className: cn("stroke-muted", classNames.track)
			}), indeterminate ? /* @__PURE__ */ jsx("circle", {
				...arc,
				...dash,
				"data-part": "bar",
				className: cn(PROGRESS_TONE_STROKE[tone], classNames.bar)
			}) : /* @__PURE__ */ jsx(ProgressIndicator, {
				render: /* @__PURE__ */ jsx("circle", {
					...arc,
					...dash
				}),
				"data-part": "bar",
				className: cn("h-auto bg-transparent bg-none transition-[stroke-dashoffset] duration-300 ease-out motion-reduce:transition-none", PROGRESS_TONE_STROKE[tone], classNames.bar)
			})]
		}), showValue && !indeterminate ? /* @__PURE__ */ jsx(ProgressValue, {
			"data-part": "value",
			className: cn("absolute ms-0 text-[11px] font-medium text-inherit tabular-nums", classNames.value),
			children: children !== void 0 ? () => children : format ? void 0 : () => percentText
		}) : children ? /* @__PURE__ */ jsx("span", {
			"data-part": "value",
			className: cn("absolute text-[11px] font-medium tabular-nums", classNames.value),
			children
		}) : null]
	});
}
/** Diameters per spinner size, px. */
const SPINNER_SIZES = {
	xs: 12,
	sm: 16,
	md: 20,
	lg: 28
};
/** An indeterminate loading indicator for a button, a row or an inline wait: a spinning ring or three pulsing dots. */
function Spinner({ size = "sm", variant = "ring", label = "Loading", className }) {
	const px = SPINNER_SIZES[size];
	if (variant === "dots") return /* @__PURE__ */ jsx("span", {
		role: "status",
		"aria-label": label,
		className: cn("inline-flex items-center gap-[3px]", className),
		children: [
			0,
			1,
			2
		].map((i) => /* @__PURE__ */ jsx("span", {
			className: "animate-pulse rounded-full bg-current opacity-70 motion-reduce:animate-none",
			style: {
				width: px / 4,
				height: px / 4,
				animationDelay: `${i * 150}ms`
			}
		}, i))
	});
	return /* @__PURE__ */ jsx("span", {
		role: "status",
		"aria-label": label,
		className: cn("inline-block shrink-0", className),
		style: {
			width: px,
			height: px
		},
		children: /* @__PURE__ */ jsxs("svg", {
			viewBox: "0 0 24 24",
			fill: "none",
			className: "size-full animate-spin motion-reduce:animate-[spin_3s_linear_infinite]",
			"aria-hidden": true,
			children: [/* @__PURE__ */ jsx("circle", {
				cx: "12",
				cy: "12",
				r: "9.5",
				stroke: "currentColor",
				strokeWidth: "3",
				className: "opacity-20"
			}), /* @__PURE__ */ jsx("path", {
				d: "M21.5 12a9.5 9.5 0 0 0-9.5-9.5",
				stroke: "currentColor",
				strokeWidth: "3",
				strokeLinecap: "round"
			})]
		})
	});
}
/** Corner radius per `Skeleton` shape; `md` (the default) names none, so ui's skeleton keeps the design language's corner (Kitora's is `rounded-md`). */
const SKELETON_ROUNDED = {
	sm: "rounded-sm",
	md: "",
	full: "rounded-full"
};
/**
* The opt-in `animation="wave"`: the pulse is switched off and a soft light band sweeps across the block on its `::after`, so the markup is the
* same element. The sweep is the shared `enter` keyframe (@kitora/primitives/styles.css), looped from -100% to 100% the way ui's indeterminate progress bar
* sweeps, with no keyframe of its own; it runs from the inline start, so it is mirrored under `rtl:`, and under reduced motion the band is not drawn at all. The band's
* colour is the skeleton slot's `wave` (`--dk-skeleton-wave`, Kitora's background at 60%).
*/
const SKELETON_ANIMATION = {
	pulse: "",
	wave: "relative overflow-hidden animate-none after:absolute after:inset-0 after:bg-linear-to-r after:from-transparent after:via-[color:var(--dk-skeleton-wave,color-mix(in_oklab,var(--background)_60%,transparent))] after:to-transparent after:animate-in after:[--tw-animation-duration:1.6s] after:[--tw-animation-iteration-count:infinite] after:[--tw-ease:ease-in-out] after:[--tw-enter-translate-x:-100%] after:[transform:translateX(100%)] rtl:after:[--tw-enter-translate-x:100%] rtl:after:[transform:translateX(-100%)] motion-reduce:after:hidden",
	none: "animate-none"
};
/**
* A block placeholder; size it with classes, or wrap the real content and switch `loading` off when it arrives. Renders ui's `Skeleton` primitive (the pulse and
* the muted fill), still under reduced motion. A bare block is hidden from assistive tech (wrap a set in `SkeletonGroup` so "Loading" is spoken once); a wrapping
* one is `aria-busy` with its content hidden (`visibility: hidden` takes it out of the accessibility tree and the tab order).
*/
function Skeleton$1({ className, rounded = "md", animation = "pulse", loading = true, children }) {
	const wraps = children !== void 0 && children !== null && children !== false;
	if (!loading) return wraps ? /* @__PURE__ */ jsx(Fragment$1, { children }) : null;
	const motion = SKELETON_ANIMATION[animation];
	const dataAnimation = animation === "pulse" ? void 0 : animation;
	if (!wraps) return /* @__PURE__ */ jsx(Skeleton, {
		"aria-hidden": true,
		"data-animation": dataAnimation,
		className: cn("motion-reduce:animate-none", motion, SKELETON_ROUNDED[rounded], className)
	});
	return /* @__PURE__ */ jsx(Skeleton, {
		"aria-busy": "true",
		"data-part": "skeleton",
		"data-loading": "",
		"data-animation": dataAnimation,
		className: cn("motion-reduce:animate-none", motion, SKELETON_ROUNDED[rounded], className),
		children: /* @__PURE__ */ jsx("div", {
			"data-part": "skeleton-content",
			className: "invisible",
			children
		})
	});
}
/** Lines of text; the last one is shorter, the way a real paragraph ends. */
function SkeletonText({ lines = 3, animation, className }) {
	return /* @__PURE__ */ jsx("div", {
		"aria-hidden": true,
		className: cn("space-y-1.5", className),
		children: Array.from({ length: lines }, (_, i) => /* @__PURE__ */ jsx(Skeleton$1, {
			className: cn("h-3", i === lines - 1 && lines > 1 ? "w-3/5" : "w-full"),
			rounded: "sm",
			animation
		}, i))
	});
}
/** Wraps skeletons as one busy region so assistive tech hears "Loading" once, not every block. */
function SkeletonGroup({ label = "Loading", children, className }) {
	return /* @__PURE__ */ jsx("div", {
		role: "status",
		"aria-busy": true,
		"aria-label": label,
		className,
		children
	});
}
//#endregion
export { CircularProgress, LINEAR_PROGRESS_SIZES, LinearProgress, PROGRESS_TONE_BAR, PROGRESS_TONE_STROKE, SPINNER_SIZES, SectionedProgress, Skeleton$1 as Skeleton, SkeletonGroup, SkeletonText, Spinner, ringGeometry, sectionPlacements };
