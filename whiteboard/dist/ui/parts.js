"use client";
import { useState } from "react";
import { Kbd, detectPlatform } from "@kitora/keyboard";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ROVING_ITEM_ATTR, useRoving } from "@kitora/keyboard/roving";
import { IconButton } from "@kitora/ui/icon-button";
import { Separator } from "@kitora/ui/separator";
import { cn } from "@kitora/ui/utils";
//#region src/ui/parts.tsx
/** The floating card every board control sits on. */
const PANEL_CLASS = "rounded-lg border border-border/80 bg-popover/95 text-popover-foreground shadow-[0_1px_2px_rgb(0_0_0/0.06),0_4px_16px_-4px_rgb(0_0_0/0.12)] backdrop-blur-sm";
/** The floating card (`PANEL_CLASS`) a board control sits on, as a div. */
function Panel({ className, ...rest }) {
	return /* @__PURE__ */ jsx("div", {
		className: cn(PANEL_CLASS, className),
		...rest
	});
}
/** A panel that is a WAI-ARIA toolbar: Tab lands on one button, the arrows, Home and End move between them. */
function ToolbarPanel({ label, orientation = "horizontal", className, ...rest }) {
	const { ref } = useRoving({
		orientation,
		loop: true,
		typeahead: false
	});
	return /* @__PURE__ */ jsx("div", {
		ref,
		role: "toolbar",
		"aria-label": label,
		"aria-orientation": orientation,
		className: cn(PANEL_CLASS, className),
		...rest
	});
}
/**
* A 28px icon button: ui's `IconButton` with the board's look, a tooltip naming it and its key (drawn
* as keyboard-kit key caps), and a roving-focus item inside a `ToolbarPanel`. `data-active` stays for
* hosts that style or query pressed tools by it.
*/
function IconButton$1({ label, shortcut, active, side = "bottom", className, children, ...rest }) {
	const [platform] = useState(detectPlatform);
	return /* @__PURE__ */ jsx(IconButton, {
		label,
		pressed: active,
		tooltip: /* @__PURE__ */ jsxs(Fragment, { children: [label, shortcut ? /* @__PURE__ */ jsx(Kbd, {
			binding: shortcut,
			platform,
			className: "ml-1.5"
		}) : null] }),
		tooltipSide: side,
		"aria-keyshortcuts": shortcut,
		"data-active": active ? "" : void 0,
		[ROVING_ITEM_ATTR]: "",
		className: cn("shrink-0 text-foreground/75 hover:text-foreground [&_svg]:size-4", className),
		...rest,
		children
	});
}
/**
* The "No fill" toggle beside the fill swatches: a chip with a red slash. Colours themselves are
* pickers' `ColorSwatches`; "none" is not a colour, so it is its own button.
*/
function NoFillButton({ active, onClick }) {
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		"aria-label": "No fill",
		"aria-pressed": active,
		onClick,
		className: cn("relative size-5 shrink-0 rounded-md border border-black/10 outline-none transition-transform hover:scale-110 focus-visible:ring-2 focus-visible:ring-ring dark:border-white/15", active && "ring-2 ring-primary ring-offset-1 ring-offset-popover"),
		style: { backgroundImage: "linear-gradient(45deg, transparent 45%, #ef4444 45%, #ef4444 55%, transparent 55%)" }
	});
}
/** A thin separator between groups of controls in a panel or toolbar. */
function Divider({ vertical = true }) {
	return /* @__PURE__ */ jsx(Separator, {
		orientation: vertical ? "vertical" : "horizontal",
		className: vertical ? "mx-0.5 data-vertical:h-5 data-vertical:self-center" : "my-1"
	});
}
/** A labelled row inside a panel. */
function Field({ label, children }) {
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ jsx("span", {
			className: "text-[11px] font-medium text-muted-foreground",
			children: label
		}), /* @__PURE__ */ jsx("div", {
			className: "flex flex-wrap items-center gap-1",
			children
		})]
	});
}
//#endregion
export { Divider, Field, IconButton$1 as IconButton, NoFillButton, PANEL_CLASS, Panel, ToolbarPanel };
