"use client";
import { cn } from "./utils.js";
import { Progress as Progress$1 } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/progress.tsx
const INDETERMINATE = "w-2/5 animate-in [--tw-animation-duration:1.4s] [--tw-animation-iteration-count:infinite] [--tw-ease:cubic-bezier(0.65,0,0.35,1)] [--tw-enter-translate-x:-100%] [transform:translateX(260%)] rtl:[--tw-enter-translate-x:100%] rtl:[transform:translateX(-260%)] motion-reduce:animate-none motion-reduce:[transform:none]";
/**
* A progress bar: `Progress.Root` from @kitora/primitives with the track and bar drawn after its children (put a
* `ProgressLabel` and `ProgressValue` inside). `value={null}` draws an indeterminate sweep.
*/
function Progress({ className, children, value, ...props }) {
	return /* @__PURE__ */ jsxs(Progress$1.Root, {
		value,
		"data-slot": "progress",
		className: cn("flex flex-wrap gap-3", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(ProgressTrack, { children: /* @__PURE__ */ jsx(ProgressIndicator, {}) })]
	});
}
/**
* The bare progress root, with no track drawn for you: compose your own
* `ProgressTrack` / `ProgressIndicator` (a buffer bar, per-tone fills, a ref on the bar) inside
* it. `Progress` is this root plus the default track; kits that need more build on this one.
*/
function ProgressRoot({ className, ...props }) {
	return /* @__PURE__ */ jsx(Progress$1.Root, {
		"data-slot": "progress",
		className,
		...props
	});
}
/** The rounded track the bar fills; goes in `ProgressRoot` around `ProgressIndicator`. */
function ProgressTrack({ className, ...props }) {
	return /* @__PURE__ */ jsx(Progress$1.Track, {
		className: cn("relative flex h-[var(--dk-progress-h,calc(var(--spacing)*1))] w-full items-center overflow-x-hidden rounded-[var(--dk-progress-radius,calc(infinity*1px))] bg-[color:var(--dk-progress-track,var(--muted))] after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:shadow-[shadow:var(--dk-progress-shadow,0_0_#0000)]", className),
		"data-slot": "progress-track",
		...props
	});
}
/** The filled bar inside `ProgressTrack`: as wide as the value, or a looping 40% sweep while indeterminate. */
function ProgressIndicator({ className, ...props }) {
	return /* @__PURE__ */ jsx(Progress$1.Indicator, {
		"data-slot": "progress-indicator",
		className: (state) => cn("h-full bg-[color:var(--dk-progress-indicator,var(--primary))] bg-[image:var(--dk-progress-sheen,none)] transition-all", state.status === "indeterminate" && INDETERMINATE, typeof className === "function" ? className(state) : className),
		...props
	});
}
/** The visible name of the bar, in medium weight; it labels the progressbar. */
function ProgressLabel({ className, ...props }) {
	return /* @__PURE__ */ jsx(Progress$1.Label, {
		className: cn("text-sm font-medium", className),
		"data-slot": "progress-label",
		...props
	});
}
/** The formatted value as text, pushed to the end of the row in muted tabular figures. */
function ProgressValue({ className, ...props }) {
	return /* @__PURE__ */ jsx(Progress$1.Value, {
		className: cn("ms-auto text-sm text-muted-foreground tabular-nums", className),
		"data-slot": "progress-value",
		...props
	});
}
//#endregion
export { Progress, ProgressIndicator, ProgressLabel, ProgressRoot, ProgressTrack, ProgressValue };
