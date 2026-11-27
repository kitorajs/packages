"use client";
import { cn } from "./utils.js";
import { useMessage } from "./message.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import "react";
import { jsx } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
//#region src/bubble.tsx
/** The bubble looks. */
const BUBBLE_VARIANTS = [
	"default",
	"secondary",
	"muted",
	"tinted",
	"outline",
	"ghost",
	"destructive"
];
/** The bubble's class names for a variant and side, for an element that should look like a bubble. */
const bubbleVariants = /* @__PURE__ */ cva("w-fit max-w-[85%] min-w-0 wrap-anywhere", {
	variants: {
		/** The fill and edge. @default "default" */
		variant: {
			default: "rounded-[var(--dk-bubble-radius,calc(var(--radius)*2.5))] bg-muted px-3 py-2",
			secondary: "rounded-[var(--dk-bubble-radius,calc(var(--radius)*2.5))] bg-secondary px-3 py-2 text-secondary-foreground",
			muted: "rounded-[var(--dk-bubble-radius,calc(var(--radius)*2.5))] bg-muted/50 px-3 py-2",
			tinted: "rounded-[var(--dk-bubble-radius,calc(var(--radius)*2.5))] bg-primary/10 px-3 py-2",
			outline: "rounded-[var(--dk-bubble-radius,calc(var(--radius)*2.5))] border bg-background px-3 py-2",
			ghost: "w-full max-w-full",
			destructive: "rounded-[var(--dk-bubble-radius,calc(var(--radius)*2.5))] border border-destructive/30 bg-destructive/5 px-3 py-2 text-destructive"
		},
		/** The side: the tail corner and, on the end, the inline end of the row. @default "start" */
		align: {
			start: "",
			end: "ms-auto"
		}
	},
	compoundVariants: [
		{
			variant: [
				"default",
				"secondary",
				"muted",
				"tinted",
				"outline",
				"destructive"
			],
			align: "start",
			className: "rounded-es-[var(--dk-bubble-tail-radius,calc(var(--radius)*1))]"
		},
		{
			variant: [
				"default",
				"secondary",
				"muted",
				"tinted",
				"outline",
				"destructive"
			],
			align: "end",
			className: "rounded-ee-[var(--dk-bubble-tail-radius,calc(var(--radius)*1))]"
		},
		{
			variant: "default",
			align: "end",
			className: "bg-[color:var(--dk-bubble-own-bg,var(--muted))] text-[color:var(--dk-bubble-own-fg,currentcolor)]"
		}
	],
	defaultVariants: {
		variant: "default",
		align: "start"
	}
});
/** A message bubble: sizes to its content up to 85% of the row, its tail on the sender's side; `ghost` spans the row with no surface. */
function Bubble({ variant = "default", align: alignProp, className, ...props }) {
	const message = useMessage();
	const align = alignProp ?? message?.align ?? "start";
	return /* @__PURE__ */ jsx("div", {
		"data-slot": "bubble",
		"data-variant": variant,
		"data-align": align,
		className: cn(bubbleVariants({
			variant,
			align
		}), className),
		...props
	});
}
/** The bubble's inner element; `render` makes it interactive (`render={<button />}`), with a focus ring in the bubble's corners. */
function BubbleContent({ className, render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn("block min-w-0 text-start", render !== void 0 && "-mx-3 -my-2 w-[calc(100%+1.5rem)] rounded-[inherit] px-3 py-2 outline-none focus-visible:ring-2 focus-visible:ring-ring in-data-[variant=ghost]:mx-0 in-data-[variant=ghost]:my-0 in-data-[variant=ghost]:w-full in-data-[variant=ghost]:p-0", className) }, props),
		state: { slot: "bubble-content" }
	});
}
//#endregion
export { BUBBLE_VARIANTS, Bubble, BubbleContent, bubbleVariants };
