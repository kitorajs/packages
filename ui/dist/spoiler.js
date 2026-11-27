"use client";
import { cn } from "./utils.js";
import { linkVariants } from "./link.js";
import { Collapsible, useControlled, useId, useIsoLayoutEffect } from "@kitora/primitives/react";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/spoiler.tsx
/** How much of the bottom fades out while closed. */
const FADE_MASK = "[mask-image:linear-gradient(to_bottom,black_calc(100%-2.5rem),transparent)]";
/**
* Content cut to `maxHeight` px (default 96) with a fade and a show more / show less button. Controlled (`open`,
* `onOpenChange`) or uncontrolled (`defaultOpen`); `labels` translates the button; `fade={false}` drops the fade.
*/
function Spoiler({ maxHeight = 96, open: openProp, defaultOpen = false, onOpenChange, labels, fade = true, className, contentClassName, triggerClassName, children, ...props }) {
	const [open, setOpenState] = useControlled({
		controlled: openProp,
		default: defaultOpen,
		name: "Spoiler",
		state: "open"
	});
	const setOpen = (next) => {
		onOpenChange?.(next);
		setOpenState(next);
	};
	const contentId = useId();
	const boxRef = React.useRef(null);
	const innerRef = React.useRef(null);
	const [contentHeight, setContentHeight] = React.useState(0);
	useIsoLayoutEffect(() => {
		const inner = innerRef.current;
		if (!inner) return void 0;
		const measure = () => setContentHeight(inner.scrollHeight);
		measure();
		if (typeof ResizeObserver === "undefined") return void 0;
		const observer = new ResizeObserver(measure);
		observer.observe(inner);
		return () => observer.disconnect();
	}, []);
	const overflowing = contentHeight > maxHeight;
	const clipped = overflowing && !open;
	const onFocusCapture = (event) => {
		if (!clipped || !boxRef.current) return;
		const box = boxRef.current.getBoundingClientRect();
		if (event.target.getBoundingClientRect().bottom > box.top + maxHeight) setOpen(true);
	};
	return /* @__PURE__ */ jsxs(Collapsible.Root, {
		"data-slot": "spoiler",
		open,
		onOpenChange: (next) => setOpen(next),
		className: cn("flex flex-col items-start gap-1.5", className),
		...overflowing ? null : { "data-fits": "" },
		...props,
		children: [/* @__PURE__ */ jsx("div", {
			ref: boxRef,
			id: contentId,
			"data-slot": "spoiler-content",
			...clipped ? { "data-clipped": "" } : null,
			onFocusCapture,
			className: cn("w-full overflow-hidden transition-[max-height] duration-200 ease-out motion-reduce:transition-none", clipped && fade && FADE_MASK, contentClassName),
			style: overflowing ? { maxHeight: open ? contentHeight : maxHeight } : void 0,
			children: /* @__PURE__ */ jsx("div", {
				ref: innerRef,
				children
			})
		}), overflowing ? /* @__PURE__ */ jsx(Collapsible.Trigger, {
			"data-slot": "spoiler-trigger",
			"aria-controls": contentId,
			className: cn(linkVariants(), "text-[13px]", triggerClassName),
			children: open ? labels?.showLess ?? "Show less" : labels?.showMore ?? "Show more"
		}) : null]
	});
}
//#endregion
export { Spoiler };
