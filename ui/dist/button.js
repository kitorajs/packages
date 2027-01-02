"use client";
import { cn } from "./utils.js";
import { useButton, useRender } from "@kitora/primitives/react";
import * as React from "react";
import { LoaderCircleIcon } from "lucide-react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/button.tsx
const SHEEN = "bg-[image:var(--dk-button-sheen,none)]";
/**
* Coarse-pointer hit area: an invisible `::after` grows the target to at least 44×44 under a touch
* pointer (WCAG 2.5.5 / Apple HIG) without changing the drawn size. `min(0px, (100% - 44px) / 2)` is a
* negative inset for a box under 44px and 0 for a larger one, so big buttons are untouched; nothing at
* all applies under a fine pointer. Every button carries it (in `buttonVariants`); exported for a caller's
* own small control. A pointer-only class, so the default look is unchanged.
*/
const BUTTON_HIT_AREA_CLASS = "pointer-coarse:after:absolute pointer-coarse:after:inset-x-[min(0px,calc((100%-44px)/2))] pointer-coarse:after:inset-y-[min(0px,calc((100%-44px)/2))]";
/** The button's class names for a variant and size, for an element that should look like a button. */
const buttonVariants = /* @__PURE__ */ cva([
	"group/button relative inline-flex shrink-0 items-center justify-center gap-1.5",
	"font-[weight:var(--dk-button-weight,500)] tracking-[-0.005em] whitespace-nowrap font-[var(--font-sans)]",
	"rounded-[var(--dk-button-radius,calc(var(--radius)*0.75))] border border-transparent select-none",
	"transition-[background,border-color,color,box-shadow,transform] duration-150",
	"outline-none disabled:pointer-events-none disabled:opacity-50",
	"active:translate-y-[var(--dk-button-press-y,1px)] active:[--tw-inset-shadow:var(--dk-button-press-shade,0_0_#0000)]",
	"motion-reduce:transition-none motion-reduce:active:translate-y-0",
	BUTTON_HIT_AREA_CLASS,
	"focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background",
	"aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/30",
	"[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-3.5"
].join(" "), {
	variants: {
		/** The colour scheme and emphasis. @default "default" */
		variant: {
			default: [
				"bg-primary text-primary-foreground",
				"shadow-[shadow:var(--dk-button-shadow-solid,inset_0_1px_0_0_oklch(1_0_0/0.10),0_1px_2px_0_rgb(0_0_0/0.08))]",
				SHEEN,
				"hover:bg-primary/90",
				"active:bg-primary"
			].join(" "),
			secondary: [
				"bg-secondary text-secondary-foreground",
				"shadow-[shadow:var(--dk-button-shadow-quiet,inset_0_1px_0_0_oklch(1_0_0/0.04),0_1px_1px_0_rgb(0_0_0/0.04))]",
				SHEEN,
				"hover:bg-muted"
			].join(" "),
			outline: [
				"bg-card text-foreground border-border",
				"shadow-[shadow:var(--dk-button-shadow-outline,0_1px_1px_0_rgb(0_0_0/0.03))]",
				SHEEN,
				"hover:bg-muted hover:border-border-strong"
			].join(" "),
			ghost: ["text-foreground/80", "hover:bg-muted hover:text-foreground"].join(" "),
			soft: [
				"bg-primary/10 text-primary",
				"hover:bg-primary/15",
				"dark:bg-primary/15 dark:hover:bg-primary/20"
			].join(" "),
			destructive: [
				"bg-destructive text-destructive-foreground",
				"shadow-[shadow:var(--dk-button-shadow-danger,inset_0_1px_0_0_oklch(1_0_0/0.10),0_1px_2px_0_rgb(0_0_0/0.10))]",
				SHEEN,
				"hover:bg-destructive/90"
			].join(" "),
			"destructive-soft": ["bg-destructive/10 text-destructive", "hover:bg-destructive/15"].join(" "),
			link: ["text-primary underline-offset-4 px-0 h-auto", "hover:underline"].join(" ")
		},
		/** The height and padding; the `icon-*` sizes make a square button for a lone icon. @default "default" */
		size: {
			xs: "h-[var(--dk-button-h-xs,calc(var(--spacing)*6))] px-2 text-[length:var(--dk-button-text-xs,var(--text-xs))] leading-[var(--text-xs--line-height)] gap-1 has-[>svg:only-child]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
			sm: "h-[var(--dk-button-h-sm,calc(var(--spacing)*7))] px-2.5 text-[length:var(--dk-button-text-sm,13px)] has-[>svg:only-child]:px-1.5",
			default: "h-[var(--dk-button-h-md,calc(var(--spacing)*8))] px-3 text-[length:var(--dk-button-text-md,13px)]",
			lg: "h-[var(--dk-button-h-lg,calc(var(--spacing)*9))] px-3.5 text-[length:var(--dk-button-text-lg,var(--text-sm))] [line-height:var(--tw-leading,var(--text-sm--line-height))]",
			xl: "h-[var(--dk-button-h-xl,calc(var(--spacing)*10))] px-4 text-[length:var(--dk-button-text-xl,var(--text-sm))] [line-height:var(--tw-leading,var(--text-sm--line-height))]",
			icon: "size-[var(--dk-button-h-md,calc(var(--spacing)*8))] px-0",
			"icon-xs": "size-[var(--dk-button-h-xs,calc(var(--spacing)*6))] px-0 [&_svg:not([class*='size-'])]:size-3",
			"icon-sm": "size-[var(--dk-button-h-sm,calc(var(--spacing)*7))] px-0",
			"icon-lg": "size-[var(--dk-button-h-lg,calc(var(--spacing)*9))] px-0"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
/**
* `focusableWhenDisabled`: drawn like `disabled:` (faded, no press nudge or press shade), but WITHOUT
* `pointer-events-none`, so hover still reaches the button and a Tooltip on it can say why it is off.
*/
const FOCUSABLE_DISABLED_CLASS = "aria-disabled:cursor-not-allowed aria-disabled:opacity-50 aria-disabled:active:translate-y-0 aria-disabled:active:[--tw-inset-shadow:0_0_#0000]";
/** `loading`: full opacity (it is busy, not unavailable), a progress cursor, and no press feedback. */
const LOADING_CLASS = "cursor-progress active:translate-y-0 active:[--tw-inset-shadow:0_0_#0000]";
/** Spinner shared by both loading layouts; `aria-hidden` because `aria-busy` already says it. */
function Spinner() {
	return /* @__PURE__ */ jsx(LoaderCircleIcon, {
		"aria-hidden": "true",
		className: "animate-spin motion-reduce:animate-none"
	});
}
/** A render element that is not a plain `<button>` makes the button non-native (role and key handling). */
function rendersNativeButton(render) {
	if (render == null || typeof render === "function") return true;
	return typeof render.type !== "string" || render.type === "button";
}
/** A render element that is a plain `<a>`. */
function rendersAnchor(render) {
	return render != null && typeof render !== "function" && render.type === "a";
}
/**
* A render element that brings its own role, keys and tab stop: an `<a>`, or a component (a router's `<Link>`), whose
* element is its own business and is a link nearly always. Giving it the button's role would announce a link as a button.
*/
function keepsOwnRole(render) {
	return rendersAnchor(render) || render != null && typeof render !== "function" && typeof render.type !== "string";
}
/** A button with Kitora's variants and sizes, plus `asChild` / `render`, `loading` and `focusableWhenDisabled`; built on the primitives' `useButton`. */
function Button({ className, variant = "default", size = "default", asChild = false, render, focusableWhenDisabled = false, nativeButton, loading = false, loadingText, children, ref, ...props }) {
	const child = asChild && React.isValidElement(children) ? children : null;
	const renderProp = child ?? render;
	const native = nativeButton ?? rendersNativeButton(renderProp);
	const { disabled, tabIndex, ...rest } = props;
	const disabledLink = Boolean(disabled) && nativeButton === false && keepsOwnRole(renderProp) && !rendersAnchor(renderProp) && !focusableWhenDisabled && !loading;
	const behaves = focusableWhenDisabled || loading || !native && !keepsOwnRole(renderProp) || disabledLink;
	const { getButtonProps, buttonRef } = useButton({
		disabled: Boolean(disabled) || loading,
		focusableWhenDisabled: focusableWhenDisabled || loading,
		tabIndex,
		native
	});
	let content = children;
	if (loading && !child) content = loadingText != null ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(Spinner, {}), loadingText] }) : /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx("span", {
		"data-slot": "button-label",
		className: "inline-flex items-center gap-[inherit] opacity-0",
		children
	}), /* @__PURE__ */ jsx("span", {
		"data-slot": "button-spinner",
		"aria-hidden": "true",
		className: "absolute inset-0 flex items-center justify-center",
		children: /* @__PURE__ */ jsx(Spinner, {})
	})] });
	const classes = cn(buttonVariants({
		variant,
		size
	}), behaves && (loading ? LOADING_CLASS : focusableWhenDisabled || disabled ? FOCUSABLE_DISABLED_CLASS : void 0), className);
	const elementProps = behaves ? getButtonProps({
		"data-slot": "button",
		"data-variant": variant,
		"data-size": size,
		className: classes,
		...disabledLink ? { role: void 0 } : {},
		...rest,
		...loading ? {
			"aria-busy": true,
			"data-loading": ""
		} : {},
		...child ? {} : { children: content }
	}) : {
		"data-slot": "button",
		"data-variant": variant,
		"data-size": size,
		className: classes,
		...props,
		...child ? {} : { children }
	};
	return useRender({
		defaultTagName: "button",
		render: renderProp ?? void 0,
		ref: behaves ? [ref ?? null, buttonRef] : ref,
		props: elementProps
	});
}
//#endregion
export { BUTTON_HIT_AREA_CLASS, Button, buttonVariants };
