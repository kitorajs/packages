"use client";
import { cn } from "./utils.js";
import { Accordion as Accordion$1 } from "@kitora/primitives/react";
import "react";
import { ChevronDownIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/accordion.tsx
/** A stack of collapsible sections; `Accordion.Root` from @kitora/primitives laid out as a full-width column. */
function Accordion({ className, ...props }) {
	return /* @__PURE__ */ jsx(Accordion$1.Root, {
		"data-slot": "accordion",
		className: cn("flex w-full flex-col", className),
		...props
	});
}
/** One section of the accordion: its trigger and panel, with a rule below every row but the last. */
function AccordionItem({ className, ...props }) {
	return /* @__PURE__ */ jsx(Accordion$1.Item, {
		"data-slot": "accordion-item",
		className: cn("not-last:border-b border-[color:var(--dk-accordion-divider,var(--border))]", className),
		...props
	});
}
/** The heading around a trigger (`<h3>`; `render` picks another level). AccordionTrigger renders one for you. */
function AccordionHeader({ className, ...props }) {
	return /* @__PURE__ */ jsx(Accordion$1.Header, {
		"data-slot": "accordion-header",
		className: cn("flex", className),
		...props
	});
}
/** The section's clickable title, inside its own heading, with an open / closed indicator at the inline end. */
function AccordionTrigger({ className, children, indicator, ...props }) {
	return /* @__PURE__ */ jsx(AccordionHeader, { children: /* @__PURE__ */ jsxs(Accordion$1.Trigger, {
		"data-slot": "accordion-trigger",
		className: cn("group/accordion-trigger relative flex flex-1 items-start justify-between rounded-[var(--dk-accordion-radius,calc(var(--radius)*0.75))] border border-transparent py-2.5 text-start text-sm font-[weight:var(--dk-accordion-weight,500)] transition-all outline-none hover:[text-decoration-line:var(--dk-accordion-hover-line,underline)] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring focus-visible:after:border-ring aria-disabled:pointer-events-none aria-disabled:opacity-50 **:data-[slot=accordion-trigger-icon]:ms-auto **:data-[slot=accordion-trigger-icon]:size-4 **:data-[slot=accordion-trigger-icon]:text-muted-foreground", className),
		...props,
		children: [children, indicator === void 0 ? /* @__PURE__ */ jsx(ChevronDownIcon, {
			"data-slot": "accordion-trigger-icon",
			"aria-hidden": "true",
			className: "pointer-events-none shrink-0 transition-transform duration-200 group-aria-expanded/accordion-trigger:rotate-180 motion-reduce:transition-none"
		}) : indicator === null ? null : /* @__PURE__ */ jsx("span", {
			"data-slot": "accordion-trigger-icon",
			"aria-hidden": "true",
			className: "pointer-events-none inline-flex shrink-0 items-center justify-center",
			children: indicator
		})]
	}) });
}
const PANEL_CLASS = "overflow-hidden text-sm data-open:animate-accordion-down data-closed:animate-accordion-up motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none";
/** The section's panel: opens and closes with a height animation, its children in a padded inner wrapper. */
function AccordionContent({ className, contentClassName, children, ...props }) {
	return /* @__PURE__ */ jsx(Accordion$1.Panel, {
		"data-slot": "accordion-content",
		className: typeof className === "function" ? (state) => cn(PANEL_CLASS, className(state)) : cn(PANEL_CLASS, className),
		...props,
		children: /* @__PURE__ */ jsx("div", {
			"data-slot": "accordion-content-inner",
			className: cn("h-(--accordion-panel-height) pt-0 pb-2.5 data-ending-style:h-0 data-starting-style:h-0 [&_a]:underline [&_a]:underline-offset-3 [&_a]:hover:text-foreground [&_p:not(:last-child)]:mb-4", contentClassName),
			children
		})
	});
}
//#endregion
export { Accordion, AccordionContent, AccordionHeader, AccordionItem, AccordionTrigger };
