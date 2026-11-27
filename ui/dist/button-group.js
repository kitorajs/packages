"use client";
import { cn } from "./utils.js";
import { Separator, useRender } from "@kitora/primitives/react";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/button-group.tsx
/** The group's axis, read by `ButtonGroupSeparator` so its line runs across the axis without a prop. */
const ButtonGroupContext = /* @__PURE__ */ React.createContext("horizontal");
const HIDDEN_EDGE = {
	horizontal: /* @__PURE__ */ cn("[&>*:has(+[hidden]:last-child)]:rounded-e-[var(--dk-button-radius,calc(var(--radius)*0.75))]", "[&>[hidden]:first-child+*]:rounded-s-[var(--dk-button-radius,calc(var(--radius)*0.75))] [&>[hidden]:first-child+*]:ms-0"),
	vertical: /* @__PURE__ */ cn("[&>*:has(+[hidden]:last-child)]:rounded-b-[var(--dk-button-radius,calc(var(--radius)*0.75))]", "[&>[hidden]:first-child+*]:rounded-t-[var(--dk-button-radius,calc(var(--radius)*0.75))] [&>[hidden]:first-child+*]:mt-0")
};
const ORIENTATION_CLASS = {
	horizontal: /* @__PURE__ */ cn("inline-flex items-stretch isolate", "[&>*]:rounded-none", "[&>*:first-child]:rounded-s-[var(--dk-button-radius,calc(var(--radius)*0.75))]", "[&>*:last-child]:rounded-e-[var(--dk-button-radius,calc(var(--radius)*0.75))]", "[&>*:not(:first-child)]:-ms-px", "[&>*]:relative", "[&>*:hover]:z-10 [&>*:focus-visible]:z-20", HIDDEN_EDGE.horizontal),
	vertical: /* @__PURE__ */ cn("inline-flex flex-col items-stretch isolate", "[&>*]:rounded-none", "[&>*:first-child]:rounded-t-[var(--dk-button-radius,calc(var(--radius)*0.75))]", "[&>*:last-child]:rounded-b-[var(--dk-button-radius,calc(var(--radius)*0.75))]", "[&>*:not(:first-child)]:-mt-px", "[&>*]:relative", "[&>*:hover]:z-10 [&>*:focus-visible]:z-20", HIDDEN_EDGE.vertical)
};
/**
* Joined buttons. Shares borders, rounds only outer corners (with the `button` slot's corner, so a design language rounds them as its buttons).
*
* Children should be <Button> (or `ButtonGroupText` / `ButtonGroupSeparator`). The group layers `[&>*]`
* selectors to collapse internal borders + neutralize per-button radii.
*/
function ButtonGroup({ className, orientation = "horizontal", ...props }) {
	return /* @__PURE__ */ jsx(ButtonGroupContext.Provider, {
		value: orientation,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "button-group",
			"data-orientation": orientation,
			role: "group",
			className: cn(ORIENTATION_CLASS[orientation], className),
			...props
		})
	});
}
/**
* A visible 1px seam between two joined buttons. Solid buttons have transparent borders, so two of them
* butt into one block with no divider; this draws one.
*
* Layout: the group pulls every child after the first back 1px, so the separator sits exactly on the pixel
* the two buttons share and the group's width (or height) is the same with or without it. `z-15` keeps the
* line above a hovered neighbour (z-10) but under a focused one (z-20), whose ring must not be cut.
*
* Colour: after a solid button (`default`, `destructive`) the line is that button's foreground at 30%, a
* light seam on the fill; after anything else (outline, secondary, ghost, text) it is the `border` token,
* which on an outline group lies exactly on the shared border and changes nothing. The selector reads the
* Button's own `data-variant`, so no prop is needed.
*
* `role="separator"` with `aria-orientation` (the primitive Separator): the line runs across the group's
* axis, so a horizontal group's separator is `vertical`, read from the group unless `orientation` is given.
*/
function ButtonGroupSeparator({ className, orientation, ...props }) {
	const groupOrientation = React.useContext(ButtonGroupContext);
	const lineOrientation = orientation ?? (groupOrientation === "horizontal" ? "vertical" : "horizontal");
	return /* @__PURE__ */ jsx(Separator, {
		"data-slot": "button-group-separator",
		orientation: lineOrientation,
		className: cn("relative z-15 shrink-0 self-stretch bg-border", "[[data-variant=default]+&]:bg-primary-foreground/30 [[data-variant=destructive]+&]:bg-destructive-foreground/30", lineOrientation === "vertical" ? "w-px" : "h-px", className),
		...props
	});
}
/**
* A non-interactive cell in the group: a unit, a prefix, a count. Drawn on an outline button's surface
* (card fill, `border` edge, the `button` slot's outline shadow and medium-size text) so it joins the
* buttons beside it; the group stretches it to their height. Not focusable and no role: it is text.
*/
function ButtonGroupText({ className, render, ref, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		ref,
		props: {
			"data-slot": "button-group-text",
			className: cn("inline-flex items-center gap-1.5 border border-border bg-card px-3 text-[length:var(--dk-button-text-md,13px)] font-[weight:var(--dk-button-weight,500)] text-foreground whitespace-nowrap", "shadow-[shadow:var(--dk-button-shadow-outline,0_1px_1px_0_rgb(0_0_0/0.03))]", "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5", className),
			...props
		}
	});
}
/**
* Segmented control — a muted track with the active segment lifted onto
* a card surface. Active items use `data-active` for styling.
*/
function SegmentedGroup({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "segmented-group",
		role: "group",
		className: cn("inline-flex items-center gap-0.5 rounded-md border border-border bg-muted p-0.5", className),
		...props
	});
}
//#endregion
export { ButtonGroup, ButtonGroupSeparator, ButtonGroupText, SegmentedGroup };
