"use client";
import { cn } from "./utils.js";
import { Separator as Separator$1 } from "./separator.js";
import { mergeProps, useRender } from "@kitora/primitives/react";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
import { cva } from "class-variance-authority";
import { isChildPress } from "@kitora/primitives/dom";
//#region src/item.tsx
/** The item row's class names for a variant and size. */
const itemVariants = /* @__PURE__ */ cva([
	"group/item @container/item relative flex w-full flex-wrap items-center rounded-[var(--dk-list-radius,5px)] border border-transparent text-sm outline-none",
	"data-interactive:cursor-pointer data-interactive:text-start data-interactive:hover:bg-[color:var(--dk-list-hover,color-mix(in_oklab,var(--accent)_60%,transparent))] data-interactive:focus-visible:ring-2 data-interactive:focus-visible:ring-ring",
	"data-selected:bg-[color:var(--dk-list-sel-bg,color-mix(in_oklab,var(--primary)_10%,transparent))] data-selected:text-[color:var(--dk-list-sel-fg,var(--foreground))] data-selected:[--item-muted:var(--dk-list-sel-muted,var(--muted-foreground))] data-interactive:data-selected:hover:bg-[color:var(--dk-list-sel-hover,color-mix(in_oklab,var(--primary)_15%,transparent))]",
	"data-disabled:pointer-events-none data-disabled:opacity-50"
].join(" "), {
	variants: {
		/** The row's surface: plain, an edge (`outline`) or a fill (`muted`). @default "default" */
		variant: {
			default: "",
			outline: "border-border",
			muted: "bg-muted/50"
		},
		/** The row's padding and gaps. @default "default" */
		size: {
			default: "gap-4 p-4",
			sm: "gap-2.5 px-4 py-3",
			xs: "gap-2.5 px-3 py-2"
		}
	},
	defaultVariants: {
		variant: "default",
		size: "default"
	}
});
/** The item media's class names for a variant. */
const itemMediaVariants = /* @__PURE__ */ cva("flex shrink-0 items-center justify-center gap-2 group-has-[[data-slot=item-description]]/item:self-start [&_svg]:pointer-events-none", {
	variants: { 
	/** How the media is framed: as given, a bordered icon square, a clipped thumbnail, or a 40px avatar. @default "default" */
variant: {
		default: "",
		icon: "size-8 rounded-sm border bg-muted group-data-[size=xs]/item:size-6 [&_svg:not([class*='size-'])]:size-4 group-data-[size=xs]/item:[&_svg:not([class*='size-'])]:size-3.5",
		image: "size-10 overflow-hidden rounded-sm group-data-[size=xs]/item:size-8 [&_img]:size-full [&_img]:object-cover",
		avatar: "*:data-[slot=avatar]:size-10 group-data-[size=xs]/item:*:data-[slot=avatar]:size-8"
	} },
	defaultVariants: { variant: "default" }
});
/** True when `render` is itself a control (a link or a button element): the Item then styles as one and keeps that role. */
function rendersControl(render) {
	return React.isValidElement(render) && (render.type === "a" || render.type === "button");
}
/** Whether the Item sits in an `ItemGroup`, which makes it a list item. */
const ItemGroupContext = /* @__PURE__ */ React.createContext(false);
/**
* A row: `ItemMedia`, `ItemContent` (`ItemTitle`, `ItemDescription`) and `ItemActions`, with an optional `ItemHeader` and
* `ItemFooter` spanning the row. `variant` is `default`, `outline` (an edge) or `muted` (a fill); `size` is `default`,
* `sm` or `xs`. Presentational only: put inputs in a `Field`, not in the Item.
*/
function Item({ className, variant = "default", size = "default", selected, disabled, interactive, render, onClick, ...props }) {
	const inGroup = React.useContext(ItemGroupContext);
	const isInteractive = interactive ?? rendersControl(render);
	const press = isInteractive && onClick ? (event) => isChildPress(event) ? void 0 : onClick(event) : onClick;
	const asControl = isInteractive;
	const element = useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({
			className: cn(itemVariants({
				variant,
				size
			}), className),
			...inGroup && !asControl ? { role: "listitem" } : null,
			...disabled ? { "aria-disabled": true } : null,
			...press ? { onClick: press } : null
		}, props),
		state: {
			slot: "item",
			variant,
			size,
			selected: selected || void 0,
			disabled: disabled || void 0,
			interactive: isInteractive || void 0
		}
	});
	return inGroup && asControl ? /* @__PURE__ */ jsx("div", {
		role: "listitem",
		className: "contents",
		children: element
	}) : element;
}
/** A list of Items (`role="list"`, a column): each Item inside is a `role="listitem"`. Name it with `aria-label` when it stands alone. */
function ItemGroup({ className, render, ...props }) {
	const element = useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({
			role: "list",
			className: cn("flex w-full flex-col", className)
		}, props),
		state: { slot: "item-group" }
	});
	return /* @__PURE__ */ jsx(ItemGroupContext.Provider, {
		value: true,
		children: element
	});
}
/**
* A rule between Items of a group: a ui `Separator` with no role of its own (`role="none"`). Inside the group's
* `role="list"` only list items are allowed as children, and the rule is decoration: the list items already mark where
* one row ends. A rule outside a group keeps the separator role.
*/
function ItemSeparator({ className, ...props }) {
	const inGroup = React.useContext(ItemGroupContext);
	return /* @__PURE__ */ jsx(Separator$1, {
		"data-slot": "item-separator",
		...inGroup ? DECORATIVE : null,
		className: cn("my-0", className),
		...props
	});
}
const DECORATIVE = {
	role: "none",
	"aria-orientation": void 0
};
/**
* The leading visual of a row, on the start side. `variant`: `default` (as given), `icon` (a bordered square holding an
* icon), `image` (a clipped thumbnail) or `avatar` (a ui `Avatar` at 40px).
*/
function ItemMedia({ className, variant = "default", render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn(itemMediaVariants({ variant }), className) }, props),
		state: {
			slot: "item-media",
			variant
		}
	});
}
/** The text column: `ItemTitle` over `ItemDescription`. It takes the free width and may shrink, so long text clamps instead of pushing the actions out. */
function ItemContent({ className, render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn("flex min-w-0 flex-1 flex-col gap-1", className) }, props),
		state: { slot: "item-content" }
	});
}
/** The row's name. A `<div>` by default; `render={<h3 />}` makes it a heading. */
function ItemTitle({ className, render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn("flex w-fit max-w-full items-center gap-2 text-sm leading-snug font-medium", className) }, props),
		state: { slot: "item-title" }
	});
}
/** Secondary text, clamped to two lines. On a selected row it reads the list slot's secondary colour. */
function ItemDescription({ className, render, ...props }) {
	return useRender({
		defaultTagName: "p",
		render,
		props: mergeProps({ className: cn("line-clamp-2 text-sm leading-normal font-normal text-balance text-[color:var(--item-muted,var(--muted-foreground))] [&>a]:underline [&>a]:underline-offset-4", className) }, props),
		state: { slot: "item-description" }
	});
}
/** Buttons, a switch, a badge or a menu trigger, on the end side. Below 22rem of the row's width it wraps under the content. */
function ItemActions({ className, render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn("flex shrink-0 items-center gap-2 @max-[22rem]/item:basis-full", className) }, props),
		state: { slot: "item-actions" }
	});
}
/** A full-width band above the row's media and content (a meta line, a tag row). */
function ItemHeader({ className, render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn("flex basis-full items-center justify-between gap-2", className) }, props),
		state: { slot: "item-header" }
	});
}
/** A full-width band under the row's media and content (a timestamp, a progress bar). */
function ItemFooter({ className, render, ...props }) {
	return useRender({
		defaultTagName: "div",
		render,
		props: mergeProps({ className: cn("flex basis-full items-center justify-between gap-2", className) }, props),
		state: { slot: "item-footer" }
	});
}
//#endregion
export { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemGroup, ItemHeader, ItemMedia, ItemSeparator, ItemTitle, itemMediaVariants, itemVariants };
