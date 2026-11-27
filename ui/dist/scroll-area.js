"use client";
import { cn } from "./utils.js";
import { ScrollArea as ScrollArea$1 } from "@kitora/primitives/react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/scroll-area.tsx
/**
* The fade masks, per axis set: transparent at an edge with hidden content, ramping in over the hidden distance capped
* at 24px. The horizontal gradient flips in right-to-left text because the variables count from the inline start;
* `both` intersects the two. Spelled out in full (no interpolation) so Tailwind finds every class.
*/
const FADE_CLASS = {
	y: "[mask-image:linear-gradient(to_bottom,transparent,black_min(24px,var(--scroll-area-overflow-y-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-y-end,0px))),transparent)]",
	x: "[mask-image:linear-gradient(to_right,transparent,black_min(24px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-x-end,0px))),transparent)] rtl:[mask-image:linear-gradient(to_left,transparent,black_min(24px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-x-end,0px))),transparent)]",
	both: "[mask-image:linear-gradient(to_bottom,transparent,black_min(24px,var(--scroll-area-overflow-y-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-y-end,0px))),transparent),linear-gradient(to_right,transparent,black_min(24px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-x-end,0px))),transparent)] rtl:[mask-image:linear-gradient(to_bottom,transparent,black_min(24px,var(--scroll-area-overflow-y-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-y-end,0px))),transparent),linear-gradient(to_left,transparent,black_min(24px,var(--scroll-area-overflow-x-start,0px)),black_calc(100%-min(24px,var(--scroll-area-overflow-x-end,0px))),transparent)] [mask-composite:intersect]"
};
/** When the bars are visible; `auto` adds nothing. The thumb fades rather than unmounting, so its size stays measured. */
const TYPE_CLASS = {
	auto: "",
	always: "",
	hover: "opacity-0 transition-opacity duration-150 data-hovering:opacity-100 data-scrolling:opacity-100 motion-reduce:transition-none",
	scroll: "opacity-0 transition-opacity duration-150 data-scrolling:opacity-100 motion-reduce:transition-none"
};
/**
* A scrolling box with thin themed scrollbars over the content in place of the platform's: `ScrollArea` from @kitora/primitives
* with the viewport, the bars you ask for (`scrollbars`), the corner, optional edge fades (`fade`) and when the bars show (`type`).
*/
function ScrollArea({ className, children, scrollbars = "y", fade = false, type = "auto", viewportClassName, contentClassName, ...props }) {
	const fadeAxes = fade === true ? scrollbars : fade === false ? null : fade;
	const barProps = { type };
	return /* @__PURE__ */ jsxs(ScrollArea$1.Root, {
		"data-slot": "scroll-area",
		...type !== "auto" ? { "data-type": type } : null,
		className: cn("relative", className),
		...props,
		children: [
			/* @__PURE__ */ jsx(ScrollArea$1.Viewport, {
				"data-slot": "scroll-area-viewport",
				className: cn("size-full rounded-[inherit] pe-[var(--dk-scrollbar-reserve,0px)] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-1", fadeAxes && FADE_CLASS[fadeAxes], viewportClassName),
				children: contentClassName === void 0 ? children : /* @__PURE__ */ jsx(ScrollArea$1.Content, {
					"data-slot": "scroll-area-content",
					className: contentClassName || void 0,
					children
				})
			}),
			scrollbars !== "x" ? /* @__PURE__ */ jsx(ScrollBar, { ...barProps }) : null,
			scrollbars !== "y" ? /* @__PURE__ */ jsx(ScrollBar, {
				orientation: "horizontal",
				...barProps
			}) : null,
			/* @__PURE__ */ jsx(ScrollArea$1.Corner, {})
		]
	});
}
/** One scrollbar with its thumb, vertical or horizontal; `ScrollArea` draws these, so render one yourself only when composing the parts. */
function ScrollBar({ className, orientation = "vertical", type = "auto", keepMounted, ...props }) {
	return /* @__PURE__ */ jsx(ScrollArea$1.Scrollbar, {
		"data-slot": "scroll-area-scrollbar",
		"data-orientation": orientation,
		orientation,
		keepMounted: keepMounted ?? (type === "always" ? true : void 0),
		className: cn("flex touch-none bg-[color:var(--dk-scrollbar-track,transparent)] p-px transition-colors select-none data-horizontal:h-[var(--dk-scrollbar-size,calc(var(--spacing)*2.5))] data-horizontal:flex-col data-horizontal:border-t data-horizontal:border-t-transparent data-vertical:h-full data-vertical:w-[var(--dk-scrollbar-size,calc(var(--spacing)*2.5))] data-vertical:border-s data-vertical:border-s-transparent", TYPE_CLASS[type], className),
		...props,
		children: /* @__PURE__ */ jsx(ScrollArea$1.Thumb, {
			"data-slot": "scroll-area-thumb",
			className: "relative flex-1 rounded-[var(--dk-scrollbar-radius,calc(infinity*1px))] bg-[color:var(--dk-scrollbar-thumb,var(--border))] shadow-[shadow:var(--dk-scrollbar-thumb-shadow,0_0_#0000)]"
		})
	});
}
//#endregion
export { ScrollArea, ScrollBar };
