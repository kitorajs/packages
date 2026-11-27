"use client";
import { Accordion, Tabs } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronDown } from "lucide-react";
import { cn } from "@kitora/ui/utils";
//#region src/ui/disclosure.tsx
/** The accordion looks: one `bordered` card, `separated` cards, or `flush` rows. */
const ACCORDION_VARIANTS = [
	"bordered",
	"separated",
	"flush"
];
const ROOT = {
	bordered: "divide-y rounded-lg border bg-card",
	separated: "flex flex-col gap-1.5",
	flush: "divide-y border-y"
};
const ITEM = {
	bordered: "",
	separated: "rounded-lg border bg-card",
	flush: ""
};
/** An accordion built from data, in a bordered, separated or flush look, with one or several sections open at once. */
function DisplayAccordion({ items, variant = "bordered", multiple = false, defaultValue, value, onValueChange, className, classNames }) {
	const pad = variant === "flush" ? "px-0.5" : "px-3";
	return /* @__PURE__ */ jsx(Accordion.Root, {
		multiple,
		defaultValue: defaultValue ? [...defaultValue] : void 0,
		value: value ? [...value] : void 0,
		onValueChange: (next) => onValueChange?.(next.filter((v) => typeof v === "string")),
		className: cn("text-[13px]", ROOT[variant], className, classNames?.root),
		"data-variant": variant,
		children: items.map((item) => /* @__PURE__ */ jsxs(Accordion.Item, {
			value: item.value,
			disabled: item.disabled,
			className: cn(ITEM[variant], classNames?.item),
			children: [/* @__PURE__ */ jsx(Accordion.Header, {
				className: "m-0",
				children: /* @__PURE__ */ jsxs(Accordion.Trigger, {
					className: cn("group/trigger flex min-h-9 w-full items-center gap-2 py-2 text-start font-medium transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring disabled:opacity-50", pad, classNames?.trigger),
					children: [
						item.icon ? /* @__PURE__ */ jsx("span", {
							className: "text-muted-foreground [&_svg]:size-4",
							children: item.icon
						}) : null,
						/* @__PURE__ */ jsx("span", {
							className: "min-w-0 flex-1",
							children: item.title
						}),
						item.meta ? /* @__PURE__ */ jsx("span", {
							className: "text-[12px] font-normal text-muted-foreground tabular-nums",
							children: item.meta
						}) : null,
						/* @__PURE__ */ jsx(ChevronDown, {
							className: "size-4 shrink-0 text-muted-foreground transition-transform group-data-[panel-open]/trigger:rotate-180",
							"aria-hidden": true
						})
					]
				})
			}), /* @__PURE__ */ jsx(Accordion.Panel, {
				className: "h-[var(--accordion-panel-height)] overflow-hidden text-muted-foreground transition-[height] duration-200 ease-out data-[ending-style]:h-0 data-[starting-style]:h-0",
				children: /* @__PURE__ */ jsx("div", {
					className: cn("pb-3", pad, item.icon && variant !== "flush" && "ps-9", classNames?.panel),
					children: item.content
				})
			})]
		}, item.value))
	});
}
/** The tab looks: `underline`, `pills`, `segmented` and `enclosed`. */
const TAB_VARIANTS = [
	"underline",
	"pills",
	"segmented",
	"enclosed"
];
const LIST = {
	underline: "gap-3 border-b data-[orientation=vertical]:gap-0.5 data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-e data-[orientation=vertical]:pe-2",
	pills: "gap-1",
	segmented: "gap-0.5 rounded-lg bg-muted p-0.5",
	enclosed: "gap-0 border-b data-[orientation=vertical]:border-b-0 data-[orientation=vertical]:border-e"
};
const TAB = {
	underline: "relative h-8 px-0.5 text-muted-foreground hover:text-foreground data-[active]:text-foreground after:absolute after:inset-x-0 after:-bottom-px after:h-0.5 after:rounded-full after:bg-transparent data-[active]:after:bg-foreground data-[orientation=vertical]:h-7 data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-[orientation=vertical]:px-2 data-[orientation=vertical]:after:inset-x-auto data-[orientation=vertical]:after:inset-y-1 data-[orientation=vertical]:after:-end-[9px] data-[orientation=vertical]:after:h-auto data-[orientation=vertical]:after:w-0.5",
	pills: "h-7 rounded-md px-2.5 text-muted-foreground hover:bg-accent hover:text-foreground data-[active]:bg-primary data-[active]:text-primary-foreground data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start",
	segmented: "h-6 flex-1 rounded-md px-2.5 text-muted-foreground hover:text-foreground data-[active]:bg-background data-[active]:text-foreground data-[active]:shadow-sm data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start",
	enclosed: "-mb-px h-8 rounded-t-md border border-transparent px-3 text-muted-foreground hover:text-foreground data-[active]:border-border data-[active]:border-b-background data-[active]:bg-background data-[active]:text-foreground data-[orientation=vertical]:me-[-1px] data-[orientation=vertical]:mb-0 data-[orientation=vertical]:w-full data-[orientation=vertical]:justify-start data-[orientation=vertical]:rounded-s-md data-[orientation=vertical]:rounded-se-none data-[orientation=vertical]:data-[active]:border-e-background"
};
/** Tabs built from data, in an underline, pills, segmented or enclosed look, horizontal or vertical, with icons, counts and end-of-row actions. */
function DisplayTabs({ tabs, variant = "underline", orientation = "horizontal", defaultValue, value, onValueChange, fill = false, label = "Tabs", actions, className, classNames }) {
	const vertical = orientation === "vertical";
	return /* @__PURE__ */ jsxs(Tabs.Root, {
		orientation,
		defaultValue: defaultValue ?? tabs[0]?.value,
		value,
		onValueChange: (next) => {
			if (typeof next === "string") onValueChange?.(next);
		},
		className: cn("flex text-[13px]", vertical ? "flex-row gap-4" : "flex-col gap-3", className, classNames?.root),
		"data-variant": variant,
		children: [/* @__PURE__ */ jsxs("div", {
			className: cn("flex", vertical ? "flex-col" : "items-center gap-2"),
			children: [/* @__PURE__ */ jsx(Tabs.List, {
				"aria-label": label,
				className: cn("flex", vertical ? "w-44 flex-col items-stretch" : "min-w-0 flex-1 items-center overflow-x-auto", variant === "segmented" && !fill && !vertical && "w-fit flex-initial", LIST[variant], classNames?.list),
				children: tabs.map((tab) => /* @__PURE__ */ jsxs(Tabs.Tab, {
					value: tab.value,
					disabled: tab.disabled,
					className: cn("inline-flex shrink-0 items-center justify-center gap-1.5 text-[13px] font-medium whitespace-nowrap transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-ring data-[disabled]:pointer-events-none data-[disabled]:opacity-45 [&_svg]:size-3.5", fill && !vertical && "flex-1", TAB[variant], classNames?.tab),
					children: [
						tab.icon,
						tab.label,
						tab.count !== void 0 ? /* @__PURE__ */ jsx("span", {
							className: "rounded-full bg-muted px-1.5 text-[10.5px] leading-4 text-muted-foreground tabular-nums in-data-[active]:bg-foreground/10 in-data-[active]:text-current",
							children: tab.count
						}) : null
					]
				}, tab.value))
			}), actions && !vertical ? /* @__PURE__ */ jsx("div", {
				className: "flex shrink-0 items-center gap-1",
				children: actions
			}) : null]
		}), tabs.some((t) => t.content !== void 0) ? /* @__PURE__ */ jsx("div", {
			className: "min-w-0 flex-1",
			children: tabs.map((tab) => /* @__PURE__ */ jsx(Tabs.Panel, {
				value: tab.value,
				className: cn("outline-none focus-visible:outline-2 focus-visible:outline-ring", classNames?.panel),
				children: tab.content
			}, tab.value))
		}) : null]
	});
}
//#endregion
export { ACCORDION_VARIANTS, DisplayAccordion, DisplayTabs, TAB_VARIANTS };
