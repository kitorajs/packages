"use client";
import { TONE_DOT_CLASS } from "./badges.js";
import { createContext, useContext } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { IconName } from "@kitora/ui/icon-name";
import { cn } from "@kitora/ui/utils";
//#region src/ui/status-dot.tsx
/** The status dot sizes, smallest first. */
const STATUS_DOT_SIZES = [
	"xs",
	"sm",
	"md",
	"lg"
];
const DOT_SIZE = {
	xs: "size-1.5",
	sm: "size-2",
	md: "size-2.5",
	lg: "size-3"
};
const LABEL_SIZE = {
	xs: "text-[11.5px]",
	sm: "text-[12px]",
	md: "text-[13px]",
	lg: "text-[14px]"
};
const DEFAULT_STATE = {
	tone: "neutral",
	pulse: false,
	size: "sm"
};
const StatusDotContext = /* @__PURE__ */ createContext(DEFAULT_STATE);
/** The row holding an indicator and an optional label; shares tone, pulse and size with its parts and exposes them as `data-tone`, `data-pulse`, `data-size`. */
function StatusDotRoot({ tone = DEFAULT_STATE.tone, pulse = false, size = DEFAULT_STATE.size, children, className }) {
	return /* @__PURE__ */ jsx(StatusDotContext.Provider, {
		value: {
			tone,
			pulse,
			size
		},
		children: /* @__PURE__ */ jsx("span", {
			className: cn("inline-flex items-center gap-1.5", className),
			"data-status-dot": "",
			"data-tone": tone,
			"data-pulse": pulse ? "" : void 0,
			"data-size": size,
			children
		})
	});
}
/** The dot. Decorative (`aria-hidden`) unless given a `label`. */
function StatusDotIndicator({ label, className, haloClassName }) {
	const { tone, pulse, size } = useContext(StatusDotContext);
	const a11y = label === void 0 ? { "aria-hidden": true } : {
		role: "img",
		"aria-label": label
	};
	return /* @__PURE__ */ jsx(IconName, {
		label: label ?? "",
		children: /* @__PURE__ */ jsxs("span", {
			className: cn("relative inline-flex shrink-0", DOT_SIZE[size], className),
			"data-status-indicator": "",
			...a11y,
			children: [pulse ? /* @__PURE__ */ jsx("span", {
				className: cn("absolute inset-0 rounded-full opacity-70 motion-safe:animate-ping", TONE_DOT_CLASS[tone], haloClassName),
				"data-status-halo": ""
			}) : null, /* @__PURE__ */ jsx("span", { className: cn("relative size-full rounded-full", TONE_DOT_CLASS[tone]) })]
		})
	});
}
/** Visible text beside the dot, sized with the root. */
function StatusDotLabel({ children, className }) {
	const { size } = useContext(StatusDotContext);
	return /* @__PURE__ */ jsx("span", {
		className: cn("text-foreground/90", LABEL_SIZE[size], className),
		children
	});
}
/** The preset: Root › Indicator (spoken when standalone) › Label. Built only from the public parts. */
function StatusDotPreset({ tone, pulse, size, children, label, className, classNames }) {
	const visible = children !== void 0 && children !== null && children !== false;
	return /* @__PURE__ */ jsxs(StatusDotRoot, {
		tone,
		pulse,
		size,
		className: cn(className, classNames?.root),
		children: [/* @__PURE__ */ jsx(StatusDotIndicator, {
			label: visible ? void 0 : label,
			className: classNames?.indicator,
			haloClassName: classNames?.halo
		}), visible ? /* @__PURE__ */ jsx(StatusDotLabel, {
			className: classNames?.label,
			children
		}) : null]
	});
}
/** A coloured dot for a general status (a service up, a job running, a build failed), with a visible label or a spoken one. Compose your own from `StatusDot.Root`, `Indicator` and `Label`. */
const StatusDot = /* @__PURE__ */ Object.assign(StatusDotPreset, {
	Root: StatusDotRoot,
	Indicator: StatusDotIndicator,
	Label: StatusDotLabel
});
//#endregion
export { STATUS_DOT_SIZES, StatusDot };
