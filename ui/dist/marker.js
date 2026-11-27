"use client";
import { cn } from "./utils.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/marker.tsx
/** The marker looks. */
const MARKER_VARIANTS = [
	"default",
	"border",
	"separator"
];
const MarkerVariantContext = /* @__PURE__ */ React.createContext("default");
const ROOT_CLASS = {
	default: "flex min-w-0 items-center gap-2 px-4 py-1 text-[12px] text-muted-foreground",
	border: "flex min-w-0 items-center gap-2 rounded-md border px-2.5 py-1.5 text-[12px] text-muted-foreground",
	separator: "mx-4 my-2 flex min-w-0 items-center gap-3 before:h-px before:flex-1 before:bg-border after:h-px after:flex-1 after:bg-border"
};
/** The sticky separator: the label row pinned to the top while its section scrolls by (the rule is a sibling before it). */
const STICKY_SEPARATOR_CLASS = "pointer-events-none sticky top-1 z-10 -mt-[11px] mb-1 flex justify-center";
/** A non-message line: a day separator, "New messages", "Conversation compacted". */
function Marker({ variant = "default", label, sticky = false, className, render, children, ...props }) {
	const separator = variant === "separator";
	const element = useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({
			role: separator ? "separator" : void 0,
			"aria-label": separator ? label ?? (typeof children === "string" ? children : void 0) : void 0,
			className: cn(separator && sticky ? STICKY_SEPARATOR_CLASS : ROOT_CLASS[variant], className),
			children: separator && typeof children === "string" ? /* @__PURE__ */ jsx(MarkerContent, { children }) : children
		}, props),
		state: {
			slot: "marker",
			variant,
			sticky: sticky || void 0
		}
	});
	return /* @__PURE__ */ jsxs(MarkerVariantContext.Provider, {
		value: variant,
		children: [separator && sticky ? /* @__PURE__ */ jsx("div", {
			"aria-hidden": true,
			"data-slot": "marker-rule",
			className: "mx-4 mt-4 h-px bg-border"
		}) : null, element]
	});
}
/** The marker's icon; decorative (`aria-hidden`), so the text must say it all. */
function MarkerIcon({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		"data-slot": "marker-icon",
		className: cn("inline-flex shrink-0 items-center [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5", className),
		...props
	});
}
/** The marker's text; in a separator, the label pill between the rules. */
function MarkerContent({ className, ...props }) {
	const variant = React.useContext(MarkerVariantContext);
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "marker-content",
		className: cn(variant === "separator" ? "pointer-events-auto rounded-full border bg-background px-2.5 text-[11px] leading-5 font-semibold shadow-xs" : "min-w-0 break-words", className),
		...props
	});
}
//#endregion
export { MARKER_VARIANTS, Marker, MarkerContent, MarkerIcon };
