"use client";
import { POPUP_ARROW_CLASS, POPUP_BACKDROP_CLASS, POPUP_VIEWPORT_CLASS, asChildProp, cn, splitPositionerProps } from "./utils.js";
import { PreviewCard } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/hover-card.tsx
/** A card that previews what a link points to while the pointer rests on it or it has keyboard focus; `PreviewCard.Root` from @kitora/primitives. */
function HoverCard({ ...props }) {
	return /* @__PURE__ */ jsx(PreviewCard.Root, {
		"data-slot": "hover-card",
		...props
	});
}
/** The link or element that opens the hover card on hover or focus; takes `asChild` as well as `render`. */
function HoverCardTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(PreviewCard.Trigger, {
		"data-slot": "hover-card-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/** An overlay behind the hover card. */
function HoverCardBackdrop({ className, ...props }) {
	return /* @__PURE__ */ jsx(PreviewCard.Backdrop, {
		"data-slot": "hover-card-backdrop",
		className: cn(POPUP_BACKDROP_CLASS, className),
		...props
	});
}
/** An arrow on the card pointing at its trigger (`arrow` on `HoverCardContent` adds it): the dropdown menu's arrow, `POPUP_ARROW_CLASS`. */
function HoverCardArrow({ className, ...props }) {
	return /* @__PURE__ */ jsx(PreviewCard.Arrow, {
		"data-slot": "hover-card-arrow",
		className: cn(POPUP_ARROW_CLASS, className),
		...props
	});
}
/** The content of a hover card opened by several triggers: it animates between them (`morph` on `HoverCardContent` adds it). */
function HoverCardViewport({ className, ...props }) {
	return /* @__PURE__ */ jsx(PreviewCard.Viewport, {
		"data-slot": "hover-card-viewport",
		className: cn(POPUP_VIEWPORT_CLASS, className),
		...props
	});
}
/** The hover card's popup, portalled and placed against its trigger, with an optional backdrop, arrow and morph between triggers. */
function HoverCardContent({ className, side = "bottom", sideOffset = 4, align = "center", alignOffset = 4, anchor, backdrop = false, arrow = false, morph = false, container, children, ...rest }) {
	const [positionerProps, props] = splitPositionerProps(rest);
	return /* @__PURE__ */ jsxs(PreviewCard.Portal, {
		"data-slot": "hover-card-portal",
		container,
		children: [backdrop ? /* @__PURE__ */ jsx(HoverCardBackdrop, {}) : null, /* @__PURE__ */ jsxs(PreviewCard.Positioner, {
			align,
			alignOffset,
			side,
			sideOffset,
			anchor,
			...positionerProps,
			className: cn("isolate z-50", morph && "h-(--positioner-height) w-(--positioner-width) transition-[top,left,right,bottom,transform,width,height] duration-200 ease-out motion-reduce:transition-none"),
			children: [/* @__PURE__ */ jsx(PreviewCard.Popup, {
				"data-slot": "hover-card-content",
				className: cn("z-50 w-64 origin-(--transform-origin) rounded-[var(--dk-popover-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-popover-bg,var(--popover))] [backdrop-filter:var(--dk-popover-filter,none)] p-2.5 text-sm text-popover-foreground shadow-[shadow:var(--dk-popover-shadow,0_2px_4px_-1px_rgb(0_0_0/0.06),0_4px_8px_-2px_rgb(0_0_0/0.06))] ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-start-2 data-[side=inline-start]:slide-in-from-end-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-motion-scale,0.95)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-motion-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-motion-scale,0.95)]", morph && "h-(--popup-height,auto) transition-[height] ease-[var(--default-transition-timing-function)] motion-reduce:transition-none", className),
				...props,
				children: morph ? /* @__PURE__ */ jsx(HoverCardViewport, { children }) : children
			}), arrow ? /* @__PURE__ */ jsx(HoverCardArrow, {}) : null]
		})]
	});
}
/** Connects a `HoverCard` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
const createHoverCardHandle = PreviewCard.createHandle;
//#endregion
export { HoverCard, HoverCardArrow, HoverCardBackdrop, HoverCardContent, HoverCardTrigger, HoverCardViewport, createHoverCardHandle };
