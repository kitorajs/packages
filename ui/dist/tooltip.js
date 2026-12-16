"use client";
import { POPUP_VIEWPORT_CLASS, asChildProp, cn, splitPositionerProps } from "./utils.js";
import { Button } from "./button.js";
import { IconNameShownContext } from "./icon-name-context.js";
import { Popover, Tooltip as Tooltip$1 } from "@kitora/primitives/react";
import * as React from "react";
import { InfoIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/tooltip.tsx
/** The tooltip popup's look, shared by `TooltipContent` and `Toggletip` (a toggletip looks like a tooltip). */
const TOOLTIP_POPUP_CLASS = "z-50 inline-flex w-fit max-w-xs origin-(--transform-origin) items-center gap-1.5 rounded-[var(--dk-tooltip-radius,calc(var(--radius)*1))] bg-[color:var(--dk-tooltip-bg,var(--foreground))] px-3 py-1.5 text-[length:var(--dk-tooltip-text,var(--text-xs))] leading-[var(--text-xs--line-height)] text-[color:var(--dk-tooltip-fg,var(--background))] shadow-[shadow:var(--dk-tooltip-shadow,0_0_#0000)] ring-1 ring-[color:var(--dk-tooltip-edge,transparent)] has-data-[slot=kbd]:pe-1.5 data-[side=bottom]:slide-in-from-top-2 data-[side=inline-end]:slide-in-from-start-2 data-[side=inline-start]:slide-in-from-end-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-sm data-[state=delayed-open]:animate-in data-[state=delayed-open]:fade-in-0 data-[state=delayed-open]:[--tw-enter-scale:var(--dk-motion-scale,0.95)] data-open:animate-in data-open:fade-in-0 data-open:[--tw-enter-scale:var(--dk-motion-scale,0.95)] [--tw-animation-duration:var(--dk-motion-duration)] [--tw-ease:var(--dk-motion-ease)] motion-reduce:[--tw-animation-duration:0ms] data-closed:animate-out data-closed:fade-out-0 data-closed:[--tw-exit-scale:var(--dk-motion-scale,0.95)]";
/** The tooltip arrow (its display follows the slot's `--dk-tooltip-arrow`). */
const TOOLTIP_ARROW_CLASS = "z-50 [display:var(--dk-tooltip-arrow,block)] size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-[color:var(--dk-tooltip-bg,var(--foreground))] fill-[color:var(--dk-tooltip-bg,var(--foreground))] data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-start-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-end-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5";
/** Shares the open delay across the tooltips inside it, so moving between triggers shows the next at once; `Tooltip.Provider` from @kitora/primitives with `delay` 0 by default. */
function TooltipProvider({ delay = 0, ...props }) {
	return /* @__PURE__ */ jsx(Tooltip$1.Provider, {
		"data-slot": "tooltip-provider",
		delay,
		...props
	});
}
/** The root of a tooltip: holds the open state and connects the trigger and the content; `Tooltip.Root` from @kitora/primitives. */
function Tooltip({ children, ...props }) {
	return /* @__PURE__ */ jsx(Tooltip$1.Root, {
		"data-slot": "tooltip",
		...props,
		children: typeof children === "function" ? (payload) => /* @__PURE__ */ jsx(IconNameShownContext, {
			value: true,
			children: children(payload)
		}) : /* @__PURE__ */ jsx(IconNameShownContext, {
			value: true,
			children
		})
	});
}
/** The element the tooltip describes, shown on hover and keyboard focus; `asChild` renders your own element as the trigger. */
function TooltipTrigger({ asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Tooltip$1.Trigger, {
		"data-slot": "tooltip-trigger",
		...props,
		...asChildProp(asChild, children)
	});
}
/** The content of a tooltip shown for several triggers: it animates between them (`morph` on `TooltipContent` adds it). */
function TooltipViewport({ className, ...props }) {
	return /* @__PURE__ */ jsx(Tooltip$1.Viewport, {
		"data-slot": "tooltip-viewport",
		className: cn(POPUP_VIEWPORT_CLASS, className),
		...props
	});
}
/**
* The tooltip label: portal, positioner and popup in one, in the inverted tooltip look with an arrow (`arrow={false}` drops it) and an
* optional morph between triggers. Takes the Positioner's placement and collision options as its own props.
*/
function TooltipContent({ className, side = "top", sideOffset = 4, align = "center", alignOffset = 0, morph = false, arrow = true, container, children, ...rest }) {
	const [positionerProps, props] = splitPositionerProps(rest);
	return /* @__PURE__ */ jsx(Tooltip$1.Portal, {
		container,
		children: /* @__PURE__ */ jsx(Tooltip$1.Positioner, {
			align,
			alignOffset,
			side,
			sideOffset,
			...positionerProps,
			className: cn("isolate z-50", morph && "h-(--positioner-height) w-(--positioner-width) transition-[top,left,right,bottom,transform,width,height] duration-200 ease-out motion-reduce:transition-none"),
			children: /* @__PURE__ */ jsxs(Tooltip$1.Popup, {
				"data-slot": "tooltip-content",
				className: cn(TOOLTIP_POPUP_CLASS, morph && ["h-(--popup-height,auto) transition-[height] ease-[var(--default-transition-timing-function)] motion-reduce:transition-none", "w-(--popup-width,fit) duration-200"], className),
				...props,
				children: [/* @__PURE__ */ jsx(IconNameShownContext, {
					value: false,
					children: morph ? /* @__PURE__ */ jsx(TooltipViewport, {
						className: "*:inline-flex *:items-center *:gap-1.5",
						children
					}) : children
				}), arrow ? /* @__PURE__ */ jsx(Tooltip$1.Arrow, { className: TOOLTIP_ARROW_CLASS }) : null]
			})
		})
	});
}
/**
* Defers its children by one frame, so the live region it renders is in the document, empty, before the text arrives: a screen reader
* announces text added to an existing live region, not a region that mounts with its text already in it.
*/
function ToggletipLiveRegion({ children }) {
	const [shown, setShown] = React.useState(false);
	React.useEffect(() => {
		const frame = requestAnimationFrame(() => setShown(true));
		return () => cancelAnimationFrame(frame);
	}, []);
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "toggletip-live",
		role: "status",
		"aria-live": "polite",
		className: "min-w-0",
		children: shown ? children : null
	});
}
/**
* A toggletip: an info button that opens a tooltip-looking bubble on click, Enter or Space (not on hover), so touch, keyboard and screen
* reader users all reach the explanation a tooltip would hide from them. React Aria's `Toggletip` and Spectrum's `ContextualHelp` are the
* reference. Built on the primitives' Popover (non-modal): Escape and a press outside close it, focus stays on the button (`initialFocus`
* off, so typing context is not lost) and returns to it, and the bubble's text sits in a polite live region so it is announced as it opens.
* Open state is controlled (`open` + `onOpenChange`) or not (`defaultOpen`), as on `Popover`. Keep the text short and plain; a bubble that
* needs a heading, sections or links is a `ContextualHelp`, one that holds a form or actions a `Popover`.
*/
function Toggletip({ children, label = "More information", icon, trigger, className, contentClassName, arrow = true, side = "top", sideOffset = 4, align = "center", alignOffset = 0, container, ...rest }) {
	const [positionerProps, rootProps] = splitPositionerProps(rest);
	return /* @__PURE__ */ jsxs(Popover.Root, {
		"data-slot": "toggletip",
		...rootProps,
		children: [trigger ? /* @__PURE__ */ jsx(Popover.Trigger, {
			"data-slot": "toggletip-trigger",
			className,
			render: trigger
		}) : /* @__PURE__ */ jsx(Popover.Trigger, {
			"data-slot": "toggletip-trigger",
			"aria-label": label,
			className: cn("rounded-full text-muted-foreground hover:text-foreground", className),
			render: /* @__PURE__ */ jsx(Button, {
				variant: "ghost",
				size: "icon-xs"
			}),
			children: icon ?? /* @__PURE__ */ jsx(InfoIcon, {})
		}), /* @__PURE__ */ jsx(Popover.Portal, {
			container,
			children: /* @__PURE__ */ jsx(Popover.Positioner, {
				align,
				alignOffset,
				side,
				sideOffset,
				...positionerProps,
				className: "isolate z-50",
				children: /* @__PURE__ */ jsxs(Popover.Popup, {
					"data-slot": "toggletip-content",
					"aria-label": label,
					initialFocus: false,
					className: cn(TOOLTIP_POPUP_CLASS, contentClassName),
					children: [/* @__PURE__ */ jsx(ToggletipLiveRegion, { children }), arrow ? /* @__PURE__ */ jsx(Popover.Arrow, { className: TOOLTIP_ARROW_CLASS }) : null]
				})
			})
		})]
	});
}
/** Connects a `Tooltip` with triggers that sit elsewhere in the tree (`handle` on the root and on each trigger), and opens it from code. */
const createTooltipHandle = Tooltip$1.createHandle;
/**
* One tooltip shown against any element, with no trigger of its own: for a long list that shares a single tooltip among
* its rows (a grid's cells, a virtual list's labels) instead of mounting a tooltip per row. The caller decides when it
* shows (`open`) and against what (`anchor`, usually the element under the pointer or with keyboard focus). The popup is
* `aria-hidden` by default: what it shows must also reach screen readers another way (the element's own text or an
* `aria-describedby` of the caller's). Looks like `TooltipContent`.
*/
function AnchoredTooltip({ anchor, open, children, side = "top", align = "center", sideOffset = 4, arrow = true, className, container, "aria-hidden": ariaHidden = true, ...rest }) {
	const shown = open && anchor !== null;
	return /* @__PURE__ */ jsx(Tooltip$1.Root, {
		open: shown,
		children: /* @__PURE__ */ jsx(Tooltip$1.Portal, {
			container,
			children: /* @__PURE__ */ jsx(Tooltip$1.Positioner, {
				anchor,
				side,
				align,
				sideOffset,
				className: "isolate z-50",
				children: /* @__PURE__ */ jsxs(Tooltip$1.Popup, {
					"data-slot": "tooltip-content",
					"data-anchored": "",
					"aria-hidden": ariaHidden || void 0,
					className: cn(TOOLTIP_POPUP_CLASS, className),
					...rest,
					children: [children, arrow ? /* @__PURE__ */ jsx(Tooltip$1.Arrow, { className: TOOLTIP_ARROW_CLASS }) : null]
				})
			})
		})
	});
}
//#endregion
export { AnchoredTooltip, Toggletip, ToggletipLiveRegion, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger, TooltipViewport, createTooltipHandle };
