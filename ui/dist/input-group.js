"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { Input, inputSizeClassName } from "./input.js";
import { Textarea } from "./textarea.js";
import "react";
import { jsx } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/input-group.tsx
/**
* The group's height per opt-in size: the input's own size heights (same slot variables), plus the control filling the
* group, since the control keeps the input's default 32px height and would otherwise overflow a 28px group.
*/
const inputGroupSizeClassName = {
	sm: `${inputSizeClassName.sm} [&>input]:h-full`,
	default: inputSizeClassName.default,
	lg: `${inputSizeClassName.lg} [&>input]:h-full`
};
/** A text field drawn as one box with addons (icons, text, buttons) inside it around the control, with opt-in heights. */
function InputGroup({ className, size, ...props }) {
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "input-group",
		"data-size": size,
		role: "group",
		className: cn("group/input-group relative flex h-[var(--dk-input-h,calc(var(--spacing)*8))] w-full min-w-0 items-center rounded-[var(--dk-input-radius,calc(var(--radius)*0.75))] border border-input bg-[color:var(--dk-input-bg,transparent)] shadow-[shadow:var(--dk-input-shadow,0_0_#0000)] transition-colors outline-none in-data-[slot=combobox-content]:focus-within:border-inherit in-data-[slot=combobox-content]:focus-within:ring-0 has-disabled:bg-input/50 has-disabled:opacity-50 has-[[data-slot=input-group-control]:focus-visible]:border-[color:var(--dk-input-focus-border,var(--ring))] has-[[data-slot=input-group-control]:focus-visible]:ring-[length:var(--dk-input-ring-w,3px)] has-[[data-slot=input-group-control]:focus-visible]:ring-[color:var(--dk-input-ring,var(--ring))] has-[[data-slot=input-group-control]:focus-visible]:inset-shadow-[var(--dk-input-focus-line,0_0_#0000)] has-[[data-slot][aria-invalid=true]]:border-destructive has-[[data-slot][aria-invalid=true]]:ring-3 has-[[data-slot][aria-invalid=true]]:ring-destructive/20 has-[>[data-align=block-end]]:h-auto has-[>[data-align=block-end]]:flex-col has-[>[data-align=block-start]]:h-auto has-[>[data-align=block-start]]:flex-col has-[>textarea]:h-auto dark:bg-[color:var(--dk-input-bg,color-mix(in_oklab,var(--input)_30%,transparent))] dark:has-disabled:bg-input/80 dark:has-[[data-slot][aria-invalid=true]]:ring-destructive/40 has-[>[data-align=block-end]]:[&>input]:pt-3 has-[>[data-align=block-start]]:[&>input]:pb-3 has-[>[data-align=inline-end]]:[&>input]:pe-1.5 has-[>[data-align=inline-start]]:[&>input]:ps-1.5", size && inputGroupSizeClassName[size], className),
		...props
	});
}
const inputGroupAddonVariants = /* @__PURE__ */ cva("flex h-auto cursor-text items-center justify-center gap-2 py-1.5 text-sm font-medium text-muted-foreground select-none group-data-[disabled=true]/input-group:opacity-50 [&>kbd]:rounded-[calc(var(--radius)-5px)] [&>svg:not([class*='size-'])]:size-4", {
	variants: { 
	/** Where the addon sits: before or after the control on its line, or a full-width row above or below it. @default "inline-start" */
align: {
		"inline-start": "order-first ps-2 has-[>button]:ms-[-0.3rem] has-[>kbd]:ms-[-0.15rem]",
		"inline-end": "order-last pe-2 has-[>button]:me-[-0.3rem] has-[>kbd]:me-[-0.15rem]",
		"block-start": "order-first w-full justify-start px-2.5 pt-2 group-has-[>input]/input-group:pt-2 [.border-b]:pb-2",
		"block-end": "order-last w-full justify-start px-2.5 pb-2 group-has-[>input]/input-group:pb-2 [.border-t]:pt-2"
	} },
	defaultVariants: { align: "inline-start" }
});
/** What a press inside an addon leaves to itself (the old click handler skipped only buttons; links and fields count too). */
const ADDON_OWN_PRESS = "button, a[href], input, textarea, select, [role=button]";
/** An icon, text or button inside the input group, beside or above or below the control; a press on it focuses the control. */
function InputGroupAddon({ className, align = "inline-start", ...props }) {
	return /* @__PURE__ */ jsx("div", {
		role: "group",
		"data-slot": "input-group-addon",
		"data-align": align,
		className: cn(inputGroupAddonVariants({ align }), className),
		onMouseDown: (e) => {
			if (e.button !== 0) return;
			if (e.target instanceof Element && e.target.closest(ADDON_OWN_PRESS)) return;
			e.preventDefault();
			const group = e.currentTarget.parentElement;
			(group?.querySelector("[data-slot=input-group-control]") ?? group?.querySelector("input"))?.focus();
		},
		...props
	});
}
const inputGroupButtonVariants = /* @__PURE__ */ cva("flex items-center gap-2 text-sm shadow-none", {
	variants: { 
	/** The button's size inside the group; the `icon-*` sizes make a square button for a lone icon. @default "xs" */
size: {
		xs: "h-6 gap-1 rounded-[calc(var(--radius)-3px)] px-1.5 [&>svg:not([class*='size-'])]:size-3.5",
		sm: "",
		"icon-xs": "size-6 rounded-[calc(var(--radius)-3px)] p-0 has-[>svg]:p-0",
		"icon-sm": "size-8 p-0 has-[>svg]:p-0"
	} },
	defaultVariants: { size: "xs" }
});
/** A small ghost `Button` sized to sit inside the input group (a clear or copy button). */
function InputGroupButton({ className, type = "button", variant = "ghost", size = "xs", ...props }) {
	return /* @__PURE__ */ jsx(Button, {
		type,
		"data-size": size,
		variant,
		className: cn(inputGroupButtonVariants({ size }), className),
		...props
	});
}
/** Muted text inside an input group addon (a unit, a prefix such as `https://`). */
function InputGroupText({ className, ...props }) {
	return /* @__PURE__ */ jsx("span", {
		"data-slot": "input-group-text",
		className: cn("flex items-center gap-2 text-sm text-muted-foreground [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4", className),
		...props
	});
}
/** The input group's text field: an `Input` with its own border and ring removed, so the group draws them. */
function InputGroupInput({ className, ...props }) {
	return /* @__PURE__ */ jsx(Input, {
		"data-slot": "input-group-control",
		className: cn("flex-1 rounded-none border-0 bg-transparent shadow-none ring-0 focus-visible:ring-0 focus-visible:inset-shadow-none disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent", className),
		...props
	});
}
/** The input group's multi-line field: a `Textarea` with its own border and ring removed, so the group draws them. */
function InputGroupTextarea({ className, ...props }) {
	return /* @__PURE__ */ jsx(Textarea, {
		"data-slot": "input-group-control",
		className: cn("flex-1 resize-none rounded-none border-0 bg-transparent py-2 shadow-none ring-0 focus-visible:ring-0 focus-visible:inset-shadow-none disabled:bg-transparent aria-invalid:ring-0 dark:bg-transparent dark:disabled:bg-transparent", className),
		...props
	});
}
//#endregion
export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea };
