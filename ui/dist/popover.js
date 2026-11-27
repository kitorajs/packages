"use client";
import { POPUP_ARROW_CLASS, POPUP_BACKDROP_CLASS, POPUP_VIEWPORT_CLASS, asChildProp, cn, splitPositionerProps } from "./utils.js";
import { Popover as Popover$1 } from "@kitora/primitives/react";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/popover.tsx
/** The root of a popover: holds the open state and connects the trigger and the content; `Popover.Root` from @kitora/primitives. */
function Popover({ ...props }) {
	return /* @__PURE__ */ jsx(Popover$1.Root, {
		"data-slot": "popover",
		...props
	});
}
/** The element that opens and closes the popover; `asChild` renders your own element as the trigger. */
function PopoverTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Popover$1.Trigger, {
		"data-slot": "popover-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/** An overlay behind the popover. */
function PopoverBackdrop({ className, ...props }) {
	return /* @__PURE__ */ jsx(Popover$1.Backdrop, {
		"data-slot": "popover-backdrop",
		className: cn(POPUP_BACKDROP_CLASS, className),
		...props
	});
}
/** A button that closes the popover ("Done", "Cancel", an icon). `asChild` renders the child element as the button, merged onto. */
function PopoverClose({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Popover$1.Close, {
		"data-slot": "popover-close",
		...props,
		...asChildProp(asChild, children)
	});
}
/** An arrow on the popover pointing at its trigger (`arrow` on `PopoverContent` adds it): the dropdown menu's arrow, `POPUP_ARROW_CLASS`. */
function PopoverArrow({ className, ...props }) {
	return /* @__PURE__ */ jsx(Popover$1.Arrow, {
		"data-slot": "popover-arrow",
		className: cn(POPUP_ARROW_CLASS, className),
		...props
	});
}
/** The content of a popover opened by several triggers: it animates between them (`morph` on `PopoverContent` adds it). */
function PopoverViewport({ className, ...props }) {
	return /* @__PURE__ */ jsx(Popover$1.Viewport, {
		"data-slot": "popover-viewport",
		className: cn(POPUP_VIEWPORT_CLASS, className),
		...props
	});
}
/**
* The popover panel: portal, positioner and popup in one, with the popover look, a slide-and-fade on open and close, and the
* optional backdrop, arrow and morph between triggers. Takes the Positioner's placement and collision options as its own props.
*/
function PopoverContent({ className, align = "center", alignOffset = 0, side = "bottom", sideOffset = 4, anchor, backdrop = false, arrow = false, morph = false, container, children, ...rest }) {
	const [positionerProps, props] = splitPositionerProps(rest);
	return /* @__PURE__ */ jsxs(Popover$1.Portal, {
		container,
		children: [backdrop ? /* @__PURE__ */ jsx(PopoverBackdrop, {}) : null, /* @__PURE__ */ jsxs(Popover$1.Positioner, {
			align,
			alignOffset,
			side,
			sideOffset,
			anchor,
			...positionerProps,
			className: cn("isolate z-50", morph && "h-(--positioner-height) w-(--positioner-width) transition-[top,left,right,bottom,transform,width,height] duration-200 ease-out motion-reduce:transition-none"),
			children: [/* @__PURE__ */ jsx(Popover$1.Popup, {
				"data-slot": "popover-content",
				className: cn("z-50 flex w-72 origin-(--transform-origin) flex-col gap-2.5 rounded-[var(--dk-popover-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-popover-bg,var(--popover))] [backdrop-filter:var(--dk-popover-filter,none)] p-2.5 text-sm text-popover-foreground shadow-[shadow:var(--dk-popover-shadow,0_2px_4px_-1px_rgb(0_0_0/0.06),0_4px_8px_-2px_rgb(0_0_0/0.06))] ring-1 ring-foreground/10 outline-hidden duration-100 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-start-2 data-[side=inline-start]:slide-in-from-end-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-motion-scale,0.95)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-motion-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-motion-scale,0.95)]", morph && "h-(--popup-height,auto) transition-[height] ease-[var(--default-transition-timing-function)] motion-reduce:transition-none", className),
				...props,
				children: morph ? /* @__PURE__ */ jsx(PopoverViewport, {
					className: "*:flex *:flex-col *:gap-2.5",
					children
				}) : children
			}), arrow ? /* @__PURE__ */ jsx(PopoverArrow, {}) : null]
		})]
	});
}
/** A column for the title and description at the top of the content. */
function PopoverHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "popover-header",
		className: cn("flex flex-col gap-0.5 text-sm", className),
		...props
	});
}
/** The popover's heading, in medium weight; it names the popup. */
function PopoverTitle({ className, ...props }) {
	return /* @__PURE__ */ jsx(Popover$1.Title, {
		"data-slot": "popover-title",
		className: cn("font-medium", className),
		...props
	});
}
/** Muted text under the title; it describes the popup. */
function PopoverDescription({ className, ...props }) {
	return /* @__PURE__ */ jsx(Popover$1.Description, {
		"data-slot": "popover-description",
		className: cn("text-muted-foreground", className),
		...props
	});
}
/** Connects a `Popover` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
const createPopoverHandle = Popover$1.createHandle;
//#endregion
export { Popover, PopoverArrow, PopoverBackdrop, PopoverClose, PopoverContent, PopoverDescription, PopoverHeader, PopoverTitle, PopoverTrigger, PopoverViewport, createPopoverHandle };
