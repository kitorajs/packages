"use client";
import { cn } from "./utils.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/indicator.tsx
const POSITION_CLASS = {
	"top-end": "top-0 end-0 -translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2",
	"top-start": "top-0 start-0 -translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2",
	"bottom-end": "bottom-0 end-0 translate-y-1/2 translate-x-1/2 rtl:-translate-x-1/2",
	"bottom-start": "bottom-0 start-0 translate-y-1/2 -translate-x-1/2 rtl:translate-x-1/2"
};
/** The indicator badge's class names for a tone, size and dot / count shape. */
const indicatorBadgeVariants = /* @__PURE__ */ cva("pointer-events-none absolute z-10 inline-flex items-center justify-center rounded-full font-[var(--font-sans)] font-semibold tabular-nums ring-2 ring-background whitespace-nowrap", {
	variants: {
		/** The badge's colour. @default "destructive" */
		tone: {
			primary: "bg-primary text-primary-foreground",
			destructive: "bg-destructive text-destructive-foreground",
			success: "bg-emerald-700 text-white",
			muted: "bg-muted-foreground text-background"
		},
		/** The badge's size: a 8 or 10 px dot, a 14 or 16 px tall count. @default "md" */
		size: {
			sm: "",
			md: ""
		},
		dot: {
			true: "",
			false: ""
		}
	},
	compoundVariants: [
		{
			dot: true,
			size: "sm",
			className: "size-2"
		},
		{
			dot: true,
			size: "md",
			className: "size-2.5"
		},
		{
			dot: false,
			size: "sm",
			className: "h-3.5 min-w-3.5 px-1 text-[9px] leading-none"
		},
		{
			dot: false,
			size: "md",
			className: "h-4 min-w-4 px-1 text-[10px] leading-none"
		}
	],
	defaultVariants: {
		tone: "destructive",
		size: "md",
		dot: true
	}
});
/** The text a count shows: the count, or `max+` above `max` (`99+`). */
function indicatorCountText(count, max) {
	return count > max ? `${max}+` : String(count);
}
/**
* Wraps `children` and pins a badge to a corner. `count` draws a number (`max`, default 99, then `99+`); no count draws
* a dot. `position` is a logical corner (default `top-end`), `offset` moves the badge inward in px, `processing` adds
* a pulse (off under reduced motion), `label` names it for screen readers, `show={false}` hides it, `showZero` keeps a
* count of 0. `render` replaces the wrapper element.
*/
function Indicator({ count, max = 99, showZero = false, show = true, position = "top-end", offset, processing = false, label, tone, size, badgeClassName, className, render, children, ...props }) {
	const isDot = count === void 0;
	const visible = show && (isDot || count > 0 || showZero);
	const offsetStyle = offset === void 0 ? void 0 : {
		...position.startsWith("top") ? { top: offset } : { bottom: offset },
		...position.endsWith("end") ? { insetInlineEnd: offset } : { insetInlineStart: offset }
	};
	const badge = visible ? /* @__PURE__ */ jsxs("span", {
		"data-slot": "indicator-badge",
		"data-position": position,
		"aria-hidden": label !== void 0 || isDot ? true : void 0,
		className: cn(indicatorBadgeVariants({
			tone,
			size,
			dot: isDot
		}), POSITION_CLASS[position], badgeClassName),
		style: offsetStyle,
		children: [processing ? /* @__PURE__ */ jsx("span", {
			"data-slot": "indicator-pulse",
			className: "absolute inset-0 -z-10 animate-ping rounded-full bg-inherit opacity-75 motion-reduce:hidden"
		}) : null, isDot ? null : indicatorCountText(count, max)]
	}) : null;
	return useRender({
		defaultTagName: "span",
		props: mergeProps({
			className: cn("relative inline-flex shrink-0 align-middle", className),
			children: /* @__PURE__ */ jsxs(Fragment, { children: [
				children,
				badge,
				visible && label !== void 0 ? /* @__PURE__ */ jsx("span", {
					className: "sr-only",
					children: label
				}) : null
			] })
		}, props),
		render,
		state: {
			slot: "indicator",
			position,
			processing: processing || void 0
		}
	});
}
//#endregion
export { Indicator, indicatorBadgeVariants, indicatorCountText };
