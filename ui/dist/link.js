"use client";
import { cn } from "./utils.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import { ExternalLinkIcon } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/link.tsx
/** The link's class names for an underline mode, for an element that should look like a link. */
const linkVariants = /* @__PURE__ */ cva([
	"rounded-[2px] font-medium text-primary underline-offset-4",
	"outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
	"disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline",
	"aria-disabled:cursor-not-allowed aria-disabled:text-muted-foreground aria-disabled:no-underline",
	"[&_svg]:pointer-events-none [&_svg]:inline [&_svg]:ms-0.5 [&_svg]:align-[-0.1em] [&_svg:not([class*='size-'])]:size-[0.85em]"
].join(" "), {
	variants: { 
	/** When the link is underlined: on hover, always, or never. @default "hover" */
underline: {
		hover: "hover:underline",
		always: "underline",
		none: "no-underline"
	} },
	defaultVariants: { underline: "hover" }
});
/**
* An inline link. `underline` is `hover` (default), `always` or `none`; `external` opens in a new tab with a safe
* `rel`, an icon and announced text; `render` draws it as a router link or a button with the same look.
*/
function Link({ underline, external = false, externalLabel = "(opens in a new tab)", className, render, children, ...props }) {
	return useRender({
		defaultTagName: "a",
		props: mergeProps({
			className: cn(linkVariants({ underline }), className),
			...external ? {
				target: "_blank",
				rel: "noopener noreferrer"
			} : null,
			children: external ? /* @__PURE__ */ jsxs(Fragment, { children: [
				children,
				/* @__PURE__ */ jsx(ExternalLinkIcon, {
					"aria-hidden": "true",
					"data-slot": "link-external-icon"
				}),
				/* @__PURE__ */ jsx("span", {
					className: "sr-only",
					children: ` ${externalLabel}`
				})
			] }) : children
		}, props),
		render,
		state: external ? {
			slot: "link",
			external: true
		} : { slot: "link" }
	});
}
/**
* What the box lifts above the overlay: links, buttons and form controls, plus anything marked
* `data-link-box-interactive` (a text block the reader must be able to select, a custom control). The selectors sit
* inside `:where()` so they add no specificity: a control that is already `absolute` (a corner action) keeps its own
* position, and only gets the stacking order. The overlay itself is excluded, or its `::before` would size to the
* anchor instead of the box.
*/
const LIFT_CLASS = "[:where(&)_:where(a,button,input,select,textarea,summary,[data-link-box-interactive]):where(:not([data-slot=link-overlay]))]:relative [:where(&)_:where(a,button,input,select,textarea,summary,[data-link-box-interactive]):where(:not([data-slot=link-overlay]))]:z-[1]";
/** The ring when the overlay has keyboard focus: around the whole box, not the title text. */
const BOX_FOCUS_CLASS = "has-[[data-slot=link-overlay]:focus-visible]:ring-2 has-[[data-slot=link-overlay]:focus-visible]:ring-ring has-[[data-slot=link-overlay]:focus-visible]:ring-offset-1 has-[[data-slot=link-overlay]:focus-visible]:ring-offset-background";
/**
* The positioned container of a clickable card (`position: relative`, `data-slot="link-box"`). Put exactly one
* {@link LinkOverlay} inside it (the card's title); links, buttons and inputs next to it stay clickable. It takes the
* card's own look through `className`, or is drawn as a ui `Card` with `render={<Card />}`. Do not wrap another
* positioned element around the overlay: the overlay stretches to the nearest positioned ancestor.
*/
function LinkBox({ className, render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn("relative", LIFT_CLASS, BOX_FOCUS_CLASS, className) }, props),
		state: { slot: "link-box" }
	});
}
/**
* The link that makes its whole {@link LinkBox} clickable: a {@link Link} (all its props: `href`, `external`,
* `render` for a router link) with no underline by default, whose `::before` covers the box. Its own focus ring is
* turned off because the box draws one. Give it the card's title as its text, so the card has one accessible name.
*/
function LinkOverlay({ underline = "none", className, ...props }) {
	return /* @__PURE__ */ jsx(Link, {
		underline,
		className: cn("before:absolute before:inset-0 focus-visible:ring-0 focus-visible:ring-offset-0", className),
		...props,
		"data-slot": "link-overlay"
	});
}
//#endregion
export { Link, LinkBox, LinkOverlay, linkVariants };
