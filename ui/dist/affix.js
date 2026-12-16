"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { IconName } from "./icon-name.js";
import { Portal, mergeProps, useRender } from "@kitora/primitives/react";
import * as React from "react";
import { ArrowUpIcon } from "lucide-react";
import { jsx } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/affix.tsx
/** The inline safe-area inset: the larger side, since `env()` has no logical inset. */
const SAFE_INLINE = "max(env(safe-area-inset-left, 0px), env(safe-area-inset-right, 0px))";
/** The fixed placement for a corner and a distance from the edges, plus the safe-area insets. */
function affixStyle(position, offset) {
	const block = position.startsWith("top") ? { top: `calc(${offset}px + env(safe-area-inset-top, 0px))` } : { bottom: `calc(${offset}px + env(safe-area-inset-bottom, 0px))` };
	const inline = position.endsWith("end") ? { insetInlineEnd: `calc(${offset}px + ${SAFE_INLINE})` } : { insetInlineStart: `calc(${offset}px + ${SAFE_INLINE})` };
	return {
		...block,
		...inline
	};
}
/**
* Pins its content to a viewport corner. `position` is a logical corner (default `bottom-end`), `offset` the distance
* from the edges in px (default 20, plus the safe-area insets), `zIndex` its stacking (default 50). Portalled unless
* `withinPortal={false}`. `render` replaces the element.
*/
function Affix({ position = "bottom-end", offset = 20, zIndex = 50, withinPortal = true, className, style, render, ...props }) {
	const element = useRender({
		defaultTagName: "div",
		props: mergeProps({
			className: cn("fixed", className),
			style: {
				...affixStyle(position, offset),
				zIndex,
				...typeof style === "object" ? style : null
			}
		}, props),
		render,
		state: {
			slot: "affix",
			position
		}
	});
	return withinPortal ? /* @__PURE__ */ jsx(Portal, {
		fixed: true,
		children: element
	}) : element;
}
/**
* The floating button's look on a `Button` (`size="icon"`): a shadow, the size and the shape. `xs` is Button's own 32px icon size
* (BackToTop's, which follows a design language's button height); `sm` 40px, `default` 48px, `lg` 56px. `shape` `circle` is round,
* `square` keeps the button slot's corner. `extended` (icon plus text) is as tall as the size and as wide as its text.
*/
const floatButtonVariants = /* @__PURE__ */ cva("shadow-md", {
	variants: {
		size: {
			xs: "",
			sm: "",
			default: "",
			lg: ""
		},
		shape: {
			circle: "rounded-full",
			square: ""
		},
		extended: {
			false: "",
			true: "w-auto"
		}
	},
	compoundVariants: [
		{
			extended: false,
			size: "sm",
			className: "size-10 [&_svg:not([class*='size-'])]:size-4"
		},
		{
			extended: false,
			size: "default",
			className: "size-12 [&_svg:not([class*='size-'])]:size-5"
		},
		{
			extended: false,
			size: "lg",
			className: "size-14 [&_svg:not([class*='size-'])]:size-6"
		},
		{
			extended: true,
			size: "xs",
			className: "px-3"
		},
		{
			extended: true,
			size: "sm",
			className: "h-10 px-3.5 [&_svg:not([class*='size-'])]:size-4"
		},
		{
			extended: true,
			size: "default",
			className: "h-12 px-4 text-sm [&_svg:not([class*='size-'])]:size-5"
		},
		{
			extended: true,
			size: "lg",
			className: "h-14 px-5 text-base [&_svg:not([class*='size-'])]:size-6"
		}
	],
	defaultVariants: {
		size: "default",
		shape: "circle",
		extended: false
	}
});
/** Whether the user asked for reduced motion (false where `matchMedia` is missing). */
function prefersReducedMotion() {
	return typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
/** How far the page, or a scroll container, has scrolled from the top. */
function scrollTopOf(target) {
	if (target) return target.scrollTop;
	return window.scrollY || document.documentElement.scrollTop;
}
/**
* A "back to top" button in a viewport corner, shown once `target` (default the window) has scrolled past `threshold`
* px. Pressing it scrolls to the top, smoothly unless the user prefers reduced motion. `label` is the button's
* accessible name and tooltip (default "Back to top"); `children` replaces the arrow icon. `scrolled` with
* `onScrolledChange` controls whether it shows (for a host that tracks scrolling itself).
*/
function BackToTop({ threshold = 300, target, label = "Back to top", scrolled: scrolledProp, onScrolledChange, children, position, offset, zIndex, withinPortal, affixClassName, className, onClick, ...props }) {
	const [scrolledState, setScrolledState] = React.useState(false);
	const scrolled = scrolledProp ?? scrolledState;
	const onChangeRef = React.useRef(onScrolledChange);
	onChangeRef.current = onScrolledChange;
	const targetRef = React.useRef(target);
	targetRef.current = target;
	React.useEffect(() => {
		const element = targetRef.current?.() ?? null;
		const source = element ?? window;
		let last;
		const update = () => {
			const past = scrollTopOf(element) > threshold;
			if (past === last) return;
			last = past;
			setScrolledState(past);
			onChangeRef.current?.(past);
		};
		update();
		source.addEventListener("scroll", update, { passive: true });
		return () => source.removeEventListener("scroll", update);
	}, [threshold]);
	if (!scrolled) return null;
	const scrollToTop = (event) => {
		onClick?.(event);
		if (event.defaultPrevented) return;
		const behavior = prefersReducedMotion() ? "auto" : "smooth";
		const element = targetRef.current?.() ?? null;
		if (element) element.scrollTo({
			top: 0,
			behavior
		});
		else window.scrollTo({
			top: 0,
			behavior
		});
	};
	return /* @__PURE__ */ jsx(Affix, {
		position,
		offset,
		zIndex,
		withinPortal,
		"data-slot": "back-to-top",
		className: affixClassName,
		children: /* @__PURE__ */ jsx(IconName, {
			label,
			children: /* @__PURE__ */ jsx(Button, {
				variant: "outline",
				size: "icon",
				"aria-label": label,
				"data-float-button": "",
				className: cn(floatButtonVariants({
					size: "xs",
					shape: "circle"
				}), "animate-in fade-in-0 duration-200 motion-reduce:animate-none", className),
				onClick: scrollToTop,
				...props,
				children: children ?? /* @__PURE__ */ jsx(ArrowUpIcon, {})
			})
		})
	});
}
//#endregion
export { Affix, BackToTop, floatButtonVariants };
