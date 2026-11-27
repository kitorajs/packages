"use client";
import { cn } from "./utils.js";
import { ScrollArea, Tabs as Tabs$1 } from "@kitora/primitives/react";
import { jsx } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/tabs.tsx
/** The root of a set of tabs: holds the selected value and lays out the list and panels in a column (a row when vertical); `Tabs.Root` from @kitora/primitives. */
function Tabs({ className, orientation = "horizontal", ...props }) {
	return /* @__PURE__ */ jsx(Tabs$1.Root, {
		"data-slot": "tabs",
		orientation,
		className: cn("group/tabs flex gap-2 flex-col data-[orientation=vertical]:flex-row", className),
		...props
	});
}
/** The tab list's classes by `variant`, `size` and `fill`, for a host that draws its own list. */
const tabsListVariants = /* @__PURE__ */ cva("group/tabs-list inline-flex w-fit items-center justify-center rounded-[var(--dk-tabs-track-radius,calc(var(--radius)*0.75))] p-[3px] text-muted-foreground group-data-horizontal/tabs:h-[var(--dk-tabs-h,calc(var(--spacing)*8))] group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col data-[variant=line]:rounded-none has-data-[slot=tabs-indicator]:relative", {
	variants: {
		/** The look: `default` raised tabs in a muted track (the `tabs` slot), `line` an underline under the selected tab. @default "default" */
		variant: {
			default: "bg-[color:var(--dk-tabs-track,var(--muted))]",
			line: "gap-1 bg-transparent"
		},
		/** The list height and tab text: `sm`, `default` or `lg`. Opt-in; the default adds no class. The tabs follow the list's height. @default "default" */
		size: {
			sm: "group-data-horizontal/tabs:h-7 **:data-[slot=tabs-trigger]:text-xs",
			default: "",
			lg: "group-data-horizontal/tabs:h-10 **:data-[slot=tabs-trigger]:px-3"
		},
		/** Whether the list stretches to the full width (the tabs share it). @default false */
		fill: {
			true: "w-full",
			false: ""
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default",
		fill: false
	}
});
/**
* The list's horizontal scroller (`scrollable`): the primitives' ScrollArea viewport, with no visible bar, and a fade
* at whichever inline edge has content past it. The fade length is the distance scrolled past that edge, capped at
* 24px, from the `--scroll-area-overflow-x-*` variables the viewport writes; the gradient flips in right-to-left text
* because the variables count from the inline start.
*/
const TABS_SCROLL_VIEWPORT_CLASS = "max-w-full overflow-x-auto overflow-y-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden [mask-image:linear-gradient(to_right,transparent,black_min(24px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-x-end,0px))),transparent)] rtl:[mask-image:linear-gradient(to_left,transparent,black_min(24px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-x-end,0px))),transparent)]";
/** The row of tabs: `Tabs.List` from @kitora/primitives in the chosen `variant` and `size`, optionally full width or in a sideways scroller. */
function TabsList({ className, variant = "default", size, fill, scrollable = false, scrollClassName, ...props }) {
	const list = /* @__PURE__ */ jsx(Tabs$1.List, {
		"data-slot": "tabs-list",
		"data-variant": variant,
		...size && size !== "default" ? { "data-size": size } : null,
		...fill ? { "data-fill": "" } : null,
		className: cn(tabsListVariants({
			variant,
			size,
			fill
		}), scrollable && "w-max", className),
		...props
	});
	if (!scrollable) return list;
	return /* @__PURE__ */ jsx(ScrollArea.Root, {
		"data-slot": "tabs-scroll",
		className: cn("relative min-w-0 max-w-full", scrollClassName),
		children: /* @__PURE__ */ jsx(ScrollArea.Viewport, {
			"data-slot": "tabs-scroll-viewport",
			tabIndex: -1,
			className: TABS_SCROLL_VIEWPORT_CLASS,
			children: list
		})
	});
}
/** One tab in `TabsList`: raised (or underlined in `line`) while selected. */
function TabsTrigger({ className, ...props }) {
	return /* @__PURE__ */ jsx(Tabs$1.Tab, {
		"data-slot": "tabs-trigger",
		className: cn("relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-1.5 rounded-[var(--dk-tabs-tab-radius,calc(var(--radius)*0.5))] border border-transparent px-1.5 py-0.5 text-sm font-medium whitespace-nowrap text-foreground/60 transition-all group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start hover:text-foreground focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-1 focus-visible:outline-ring disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pe-1 has-data-[icon=inline-start]:ps-1 aria-disabled:pointer-events-none aria-disabled:opacity-50 dark:text-muted-foreground dark:hover:text-foreground group-data-[variant=default]/tabs-list:data-active:shadow-[shadow:var(--dk-tabs-selected-shadow,0_1px_2px_0_rgb(0_0_0/0.06),0_1px_3px_0_rgb(0_0_0/0.05))] group-data-[variant=line]/tabs-list:data-active:shadow-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4", "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:border-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent", "data-active:bg-[color:var(--dk-tabs-selected,var(--background))] data-active:border-[color:var(--dk-tabs-selected-edge,transparent)] data-active:text-foreground dark:data-active:border-[color:var(--dk-tabs-selected-edge,var(--input))] dark:data-active:bg-[color:var(--dk-tabs-selected,color-mix(in_oklab,var(--input)_30%,transparent))] dark:data-active:text-foreground", "group-has-data-[slot=tabs-indicator]/tabs-list:z-[1] group-has-data-[slot=tabs-indicator]/tabs-list:data-active:border-transparent group-has-data-[slot=tabs-indicator]/tabs-list:data-active:bg-transparent group-has-data-[slot=tabs-indicator]/tabs-list:data-active:shadow-none dark:group-has-data-[slot=tabs-indicator]/tabs-list:data-active:border-transparent dark:group-has-data-[slot=tabs-indicator]/tabs-list:data-active:bg-transparent group-has-data-[slot=tabs-indicator]/tabs-list:after:hidden", "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-end-1 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100 group-data-[variant=default]/tabs-list:data-active:after:opacity-[var(--dk-tabs-indicator,0)]", className),
		...props
	});
}
/**
* Opt-in sliding selection: put it inside `TabsList` and it follows the selected tab with a short transition (none under
* reduced motion), from the `--active-tab-*` variables the primitives' `Tabs.Indicator` writes. In the default variant
* it is the raised pill (the same `--dk-tabs-selected*` slot values a selected tab reads); in `line` it is the 2px
* underline (an inline-end bar in a vertical list). The tabs stop drawing their own selection while it is there.
* Its `left` is physical on purpose: the primitive measures the tab from the list's physical left edge.
*/
function TabsIndicator({ className, ...props }) {
	return /* @__PURE__ */ jsx(Tabs$1.Indicator, {
		"data-slot": "tabs-indicator",
		className: cn("pointer-events-none absolute z-0 transition-[left,top,width,height] duration-200 ease-out motion-reduce:transition-none", "group-data-[variant=default]/tabs-list:[left:var(--active-tab-left)] group-data-[variant=default]/tabs-list:top-(--active-tab-top) group-data-[variant=default]/tabs-list:w-(--active-tab-width) group-data-[variant=default]/tabs-list:h-(--active-tab-height)", "group-data-[variant=default]/tabs-list:rounded-[var(--dk-tabs-tab-radius,calc(var(--radius)*0.5))] group-data-[variant=default]/tabs-list:border group-data-[variant=default]/tabs-list:border-[color:var(--dk-tabs-selected-edge,transparent)] group-data-[variant=default]/tabs-list:bg-[color:var(--dk-tabs-selected,var(--background))] group-data-[variant=default]/tabs-list:shadow-[shadow:var(--dk-tabs-selected-shadow,0_1px_2px_0_rgb(0_0_0/0.06),0_1px_3px_0_rgb(0_0_0/0.05))] dark:group-data-[variant=default]/tabs-list:border-[color:var(--dk-tabs-selected-edge,var(--input))] dark:group-data-[variant=default]/tabs-list:bg-[color:var(--dk-tabs-selected,color-mix(in_oklab,var(--input)_30%,transparent))]", "group-data-[variant=line]/tabs-list:bg-foreground", "group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:[left:var(--active-tab-left)] group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:w-(--active-tab-width) group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:h-0.5 group-data-horizontal/tabs:group-data-[variant=line]/tabs-list:bottom-[-5px]", "group-data-vertical/tabs:group-data-[variant=line]/tabs-list:top-(--active-tab-top) group-data-vertical/tabs:group-data-[variant=line]/tabs-list:h-(--active-tab-height) group-data-vertical/tabs:group-data-[variant=line]/tabs-list:w-0.5 group-data-vertical/tabs:group-data-[variant=line]/tabs-list:-end-1", className),
		...props
	});
}
/** The panel a tab shows; `Tabs.Panel` from @kitora/primitives. */
function TabsContent({ className, ...props }) {
	return /* @__PURE__ */ jsx(Tabs$1.Panel, {
		"data-slot": "tabs-content",
		className: cn("flex-1 text-sm outline-none", className),
		...props
	});
}
//#endregion
export { Tabs, TabsContent, TabsIndicator, TabsList, TabsTrigger, tabsListVariants };
