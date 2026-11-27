"use client";
import { cn } from "./utils.js";
import { Rating as Rating$1 } from "@kitora/primitives/react";
import "react";
import { StarIcon } from "lucide-react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/rating.tsx
/** The classes of one rating item (focus ring, hover growth, icon size by `size`), for a host that draws its own items. */
const ratingItemVariants = /* @__PURE__ */ cva("group/rating-item relative inline-flex shrink-0 cursor-pointer rounded-sm outline-none transition-transform duration-150 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-readonly:cursor-default data-disabled:cursor-not-allowed data-disabled:opacity-50 not-data-readonly:not-data-disabled:hover:scale-110 motion-reduce:transition-none motion-reduce:hover:scale-100 [&_svg]:pointer-events-none", {
	variants: { 
	/** The icon size: `sm` 14px, `md` 20px, `lg` 28px. @default "md" */
size: {
		sm: "[&_svg]:size-3.5",
		md: "[&_svg]:size-5",
		lg: "[&_svg]:size-7"
	} },
	defaultVariants: { size: "md" }
});
/** The clip over the filled icon, by the item's fill. */
const FILL_CLIP = "pointer-events-none absolute inset-y-0 start-0 overflow-hidden w-0 group-data-[fill=half]/rating-item:w-1/2 group-data-[fill=full]/rating-item:w-full";
/**
* A star rating. Every `Rating.Root` prop passes through (`value` / `defaultValue` / `onValueChange`, `max` default 5,
* `allowHalf`, `clearable`, `readOnly`, `disabled`, `name`, `getItemLabel`); `size` is `sm`, `md` (default) or `lg`;
* `icon` swaps the star. Give it an accessible name (`aria-label` or `aria-labelledby`).
*/
function Rating({ size, icon, className, itemClassName, max = 5, ...props }) {
	const count = Math.max(0, Math.floor(max));
	const glyph = icon ?? /* @__PURE__ */ jsx(StarIcon, {});
	return /* @__PURE__ */ jsx(Rating$1.Root, {
		"data-slot": "rating",
		max,
		className: cn("inline-flex items-center gap-0.5", className),
		...props,
		children: Array.from({ length: count }, (_, i) => /* @__PURE__ */ jsxs(Rating$1.Item, {
			index: i + 1,
			"data-slot": "rating-item",
			className: cn(ratingItemVariants({ size }), itemClassName),
			children: [/* @__PURE__ */ jsx("span", {
				"data-slot": "rating-empty",
				"aria-hidden": "true",
				className: "inline-flex text-muted-foreground/45",
				children: glyph
			}), /* @__PURE__ */ jsx("span", {
				"data-slot": "rating-fill",
				"aria-hidden": "true",
				className: cn(FILL_CLIP, "text-[color:var(--dk-slider-range,var(--primary))] [&_svg]:fill-current"),
				children: glyph
			})]
		}, i + 1))
	});
}
//#endregion
export { Rating, ratingItemVariants };
