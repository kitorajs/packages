"use client";
import { cn } from "./utils.js";
import { NavigationMenu as NavigationMenu$1 } from "@kitora/primitives/react";
import * as React from "react";
import { ChevronDownIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/navigation-menu.tsx
/** The orientation of the menu, for the list and the popup (Base UI writes it on neither). */
const OrientationContext = /* @__PURE__ */ React.createContext("horizontal");
/**
* A bar of links and triggers that disclose panels of links (APG Disclosure Navigation, not a `role="menu"`): Tab walks the triggers and links,
* the arrow keys move along the list (↓ in a horizontal bar, → in a vertical one, opens the panel and moves into it), Escape closes the panel
* and returns focus to its trigger, and the pointer opens a panel after a short rest and switches between them at once. The panels share one popup
* that follows the active trigger and morphs its size (`NavigationMenuPositioner`, drawn for you unless `positioner={false}`). A menu inside a
* panel passes `positioner={false}` and renders a `NavigationMenuViewport` of its own.
*/
function NavigationMenu({ className, children, orientation = "horizontal", positioner = true, ...props }) {
	return /* @__PURE__ */ jsx(OrientationContext.Provider, {
		value: orientation,
		children: /* @__PURE__ */ jsxs(NavigationMenu$1.Root, {
			"data-slot": "navigation-menu",
			"data-orientation": orientation,
			orientation,
			className: cn("group/navigation-menu relative flex max-w-max flex-1 items-center justify-center data-[orientation=vertical]:max-w-none data-[orientation=vertical]:flex-none data-[orientation=vertical]:justify-start", className),
			...props,
			children: [children, positioner ? /* @__PURE__ */ jsx(NavigationMenuPositioner, {
				side: orientation === "vertical" ? "inline-end" : "bottom",
				align: orientation === "vertical" ? "start" : "center"
			}) : null]
		})
	});
}
/** The row (or column, in a vertical menu) of items; `NavigationMenu.List` from @kitora/primitives, laid out for the menu's orientation. */
function NavigationMenuList({ className, ...props }) {
	const orientation = React.useContext(OrientationContext);
	return /* @__PURE__ */ jsx(NavigationMenu$1.List, {
		"data-slot": "navigation-menu-list",
		className: cn("group flex flex-1 list-none flex-wrap items-center justify-center gap-0.5", orientation === "vertical" && "w-full flex-col flex-nowrap items-stretch justify-start", className),
		...props
	});
}
/** One entry in the list: a link, or a trigger with its panel. */
function NavigationMenuItem({ className, ...props }) {
	return /* @__PURE__ */ jsx(NavigationMenu$1.Item, {
		"data-slot": "navigation-menu-item",
		className: cn("relative", className),
		...props
	});
}
/** The look of a top-level entry: put it on a `NavigationMenuLink` that sits in the list beside the triggers, so a link and a trigger match. */
const navigationMenuTriggerStyle = /* @__PURE__ */ cva("group/navigation-menu-trigger inline-flex h-9 w-max items-center justify-center gap-1 rounded-[var(--dk-navmenu-radius,calc(var(--radius)*0.75))] bg-background px-2.5 py-1.5 text-sm font-medium transition-all outline-hidden select-none hover:bg-[color:var(--dk-navmenu-hover,var(--muted))] focus:bg-[color:var(--dk-navmenu-hover,var(--muted))] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-popup-open:bg-muted/50 data-popup-open:hover:bg-[color:var(--dk-navmenu-hover,var(--muted))] data-popup-open:focus:bg-[color:var(--dk-navmenu-hover,var(--muted))] data-active:bg-muted/50 group-data-[orientation=vertical]/navigation-menu:w-full group-data-[orientation=vertical]/navigation-menu:justify-between");
/** The button that opens an item's panel, styled like a top-level link and drawn with a chevron (`NavigationMenuIcon`). */
function NavigationMenuTrigger({ className, children, ...props }) {
	return /* @__PURE__ */ jsxs(NavigationMenu$1.Trigger, {
		"data-slot": "navigation-menu-trigger",
		className: cn(navigationMenuTriggerStyle(), "group", className),
		...props,
		children: [children, /* @__PURE__ */ jsx(NavigationMenuIcon, {})]
	});
}
/** The chevron on a trigger (`NavigationMenuTrigger` draws one): it turns over while its panel is open and points toward the popup in a vertical menu. */
function NavigationMenuIcon({ className, children, ...props }) {
	const orientation = React.useContext(OrientationContext);
	return /* @__PURE__ */ jsx(NavigationMenu$1.Icon, {
		"data-slot": "navigation-menu-icon",
		className: cn("relative top-px ms-0.5 size-3 transition duration-[calc(300ms*var(--dk-motion-time,1))] data-popup-open:rotate-180", orientation === "vertical" && "top-0 -rotate-90 data-popup-open:-rotate-90 rtl:rotate-90 rtl:data-popup-open:rotate-90", className),
		...props,
		children: children ?? /* @__PURE__ */ jsx(ChevronDownIcon, {
			className: "size-3",
			"aria-hidden": "true"
		})
	});
}
/**
* The panel of an item. Entering and leaving panels slide and fade toward and from the side the new trigger is on
* (`data-activation-direction`); a panel that is wider than the others sets its own width.
*/
function NavigationMenuContent({ className, ...props }) {
	return /* @__PURE__ */ jsx(NavigationMenu$1.Content, {
		"data-slot": "navigation-menu-content",
		className: cn("h-full w-max min-w-56 p-2 transition-[opacity,translate] duration-[calc(300ms*var(--dk-motion-time,1))] ease-out data-ending-style:opacity-0 data-starting-style:opacity-0 data-[activation-direction=left]:data-ending-style:translate-x-1/2 data-[activation-direction=left]:data-starting-style:-translate-x-1/2 data-[activation-direction=right]:data-ending-style:-translate-x-1/2 data-[activation-direction=right]:data-starting-style:translate-x-1/2 data-[activation-direction=up]:data-ending-style:translate-y-1/2 data-[activation-direction=up]:data-starting-style:-translate-y-1/2 data-[activation-direction=down]:data-ending-style:-translate-y-1/2 data-[activation-direction=down]:data-starting-style:translate-y-1/2 motion-reduce:transition-none", className),
		...props
	});
}
/** A link in the list or in a panel; `active` marks the current page (`aria-current="page"`). */
function NavigationMenuLink({ className, ...props }) {
	return /* @__PURE__ */ jsx(NavigationMenu$1.Link, {
		"data-slot": "navigation-menu-link",
		className: cn("flex items-center gap-1.5 rounded-[var(--dk-navmenu-radius,calc(var(--radius)*0.75))] p-2 text-sm transition-all outline-hidden hover:bg-[color:var(--dk-navmenu-hover,var(--muted))] focus:bg-[color:var(--dk-navmenu-hover,var(--muted))] focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-1 data-active:bg-muted/50 data-active:hover:bg-[color:var(--dk-navmenu-hover,var(--muted))] data-active:focus:bg-[color:var(--dk-navmenu-hover,var(--muted))] [&_svg:not([class*='size-'])]:size-4", className),
		...props
	});
}
/** The popup for the panels, in a portal: it follows the active trigger and morphs between their sizes. Pass `backdrop` to dim the page and `arrow` for a pointer. */
function NavigationMenuPositioner({ className, side = "bottom", sideOffset = 8, align = "center", alignOffset = 0, backdrop = false, arrow = false, children, ...props }) {
	return /* @__PURE__ */ jsxs(NavigationMenu$1.Portal, { children: [backdrop ? /* @__PURE__ */ jsx(NavigationMenuBackdrop, {}) : null, /* @__PURE__ */ jsx(NavigationMenu$1.Positioner, {
		"data-slot": "navigation-menu-positioner",
		side,
		sideOffset,
		align,
		alignOffset,
		className: cn("isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,width,height] duration-[calc(300ms*var(--dk-motion-time,1))] ease-[cubic-bezier(0.22,1,0.36,1)] data-instant:transition-none motion-reduce:transition-none", className),
		...props,
		children: /* @__PURE__ */ jsxs(NavigationMenuPopup, { children: [arrow ? /* @__PURE__ */ jsx(NavigationMenuArrow, {}) : null, /* @__PURE__ */ jsx(NavigationMenuViewport, { children })] })
	})] });
}
/** Moves the popup parts into a portal; use it when you compose the popup yourself (`positioner={false}`). */
function NavigationMenuPortal(props) {
	return /* @__PURE__ */ jsx(NavigationMenu$1.Portal, {
		"data-slot": "navigation-menu-portal",
		...props
	});
}
/** The panel box: popover fill, corner, shadow and a scale-and-fade on open and close; it takes the active panel's size. Goes in the positioner around `NavigationMenuViewport`. */
function NavigationMenuPopup({ className, ...props }) {
	return /* @__PURE__ */ jsx(NavigationMenu$1.Popup, {
		"data-slot": "navigation-menu-popup",
		className: cn("relative h-(--popup-height,auto) w-(--popup-width,auto) origin-(--transform-origin) rounded-[var(--dk-navmenu-popup-radius,calc(var(--radius)*1.25))] bg-[color:var(--dk-popover-bg,var(--popover))] [backdrop-filter:var(--dk-popover-filter,none)] text-popover-foreground shadow-[shadow:var(--dk-popover-shadow,0_2px_4px_-1px_rgb(0_0_0/0.06),0_4px_8px_-2px_rgb(0_0_0/0.06))] ring-1 ring-foreground/10 transition-[opacity,scale,width,height] duration-[calc(300ms*var(--dk-motion-time,1))] ease-[cubic-bezier(0.22,1,0.36,1)] outline-hidden data-ending-style:scale-95 data-ending-style:opacity-0 data-starting-style:scale-95 data-starting-style:opacity-0 motion-reduce:transition-none", className),
		...props
	});
}
/** The clipping box the panels render into: put it in `NavigationMenuPopup`, or (a nested menu) under the list. */
function NavigationMenuViewport({ className, ...props }) {
	return /* @__PURE__ */ jsx(NavigationMenu$1.Viewport, {
		"data-slot": "navigation-menu-viewport",
		className: cn("relative size-full overflow-hidden rounded-[inherit]", className),
		...props
	});
}
/** An overlay behind the popup. */
function NavigationMenuBackdrop({ className, ...props }) {
	return /* @__PURE__ */ jsx(NavigationMenu$1.Backdrop, {
		"data-slot": "navigation-menu-backdrop",
		className: cn("fixed inset-0 z-40 bg-[color:var(--dk-navmenu-backdrop,rgb(0_0_0/0.1))] duration-[calc(200ms*var(--dk-motion-time,1))] data-ending-style:opacity-0 data-starting-style:opacity-0 transition-opacity", className),
		...props
	});
}
/** An arrow on the popup pointing at the active trigger. */
function NavigationMenuArrow({ className, ...props }) {
	return /* @__PURE__ */ jsx(NavigationMenu$1.Arrow, {
		"data-slot": "navigation-menu-arrow",
		className: cn("-z-10 size-2.5 rotate-45 rounded-[2px] bg-popover ring-1 ring-foreground/10 data-[side=bottom]:-top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-start-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-end-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-1", className),
		...props
	});
}
//#endregion
export { NavigationMenu, NavigationMenuArrow, NavigationMenuBackdrop, NavigationMenuContent, NavigationMenuIcon, NavigationMenuItem, NavigationMenuLink, NavigationMenuList, NavigationMenuPopup, NavigationMenuPortal, NavigationMenuPositioner, NavigationMenuTrigger, NavigationMenuViewport, navigationMenuTriggerStyle };
