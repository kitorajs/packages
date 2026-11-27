"use client";
import { cn } from "./utils.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import { cva } from "class-variance-authority";
//#region src/badge.tsx
/** The badge's class names for a variant and size, for an element that should look like a badge. */
const badgeVariants = /* @__PURE__ */ cva("group/badge inline-flex h-[var(--dk-badge-h,calc(var(--spacing)*5))] w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-[var(--dk-badge-radius,calc(var(--radius)*2.6))] border border-transparent px-2 py-0.5 text-[length:var(--dk-badge-text,var(--text-xs))] leading-[var(--text-xs--line-height)] font-[weight:var(--dk-badge-weight,500)] whitespace-nowrap transition-all focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring has-data-[icon=inline-end]:pe-1.5 has-data-[icon=inline-start]:ps-1.5 aria-invalid:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&>svg]:pointer-events-none [&>svg]:size-3!", {
	variants: {
		/** The colour scheme. @default "default" */
		variant: {
			default: "bg-primary text-primary-foreground [a]:hover:bg-primary/80",
			secondary: "bg-secondary text-secondary-foreground [a]:hover:bg-secondary/80",
			destructive: "bg-destructive/10 text-destructive focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:focus-visible:ring-destructive/40 [a]:hover:bg-destructive/15 dark:[a]:hover:bg-destructive/20",
			outline: "border-border text-foreground [a]:hover:bg-muted [a]:hover:text-muted-foreground",
			ghost: "hover:bg-muted hover:text-muted-foreground dark:hover:bg-muted/50",
			link: "text-primary underline-offset-4 hover:underline"
		},
		/** The badge's height and label size; `md` adds no classes. @default "md" */
		size: {
			sm: "h-[calc(var(--dk-badge-h,calc(var(--spacing)*5))-var(--spacing))] px-1.5 text-[10px] leading-3 has-data-[icon=inline-end]:pe-1 has-data-[icon=inline-start]:ps-1 [&>svg]:size-2.5!",
			md: "",
			lg: "h-[calc(var(--dk-badge-h,calc(var(--spacing)*5))+var(--spacing))] px-2.5 text-sm leading-[var(--text-sm--line-height)] has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 [&>svg]:size-3.5!"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "md"
	}
});
/** A small pill label for a status, count or tag; renders a `span`, or another element through `render` (a link). */
function Badge({ className, variant = "default", size, render, ...props }) {
	return useRender({
		defaultTagName: "span",
		props: mergeProps({ className: cn(badgeVariants({
			variant,
			size
		}), className) }, props),
		render,
		state: size ? {
			slot: "badge",
			variant,
			size
		} : {
			slot: "badge",
			variant
		}
	});
}
//#endregion
export { Badge, badgeVariants };
