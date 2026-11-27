"use client";
import { cn } from "./utils.js";
import { Button } from "./button.js";
import { Popover as Popover$1, PopoverContent, PopoverTrigger } from "./popover.js";
import { mergeProps, useOverflow, useRender } from "@kitora/primitives/react";
import "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
//#region src/overflow-list.tsx
const defaultOverflowLabel = (count) => `${count} more`;
/** The default "+N": a ghost xs Button opening a Popover with the hidden items, as a list, in source order. */
function DefaultOverflow({ hidden, label, triggerRef, getKey, renderItem, indexOf }) {
	return /* @__PURE__ */ jsxs(Popover$1, { children: [/* @__PURE__ */ jsxs(PopoverTrigger, {
		ref: triggerRef,
		"aria-label": label,
		"data-slot": "overflow-list-trigger",
		render: /* @__PURE__ */ jsx(Button, {
			size: "xs",
			variant: "ghost",
			className: "min-w-6 tabular-nums"
		}),
		children: ["+", hidden.length]
	}), /* @__PURE__ */ jsx(PopoverContent, {
		align: "start",
		"data-slot": "overflow-list-popover",
		className: "w-auto max-w-[min(18rem,calc(100vw-2rem))]",
		children: /* @__PURE__ */ jsx("ul", {
			role: "list",
			"aria-label": label,
			className: "flex max-h-72 flex-wrap gap-1 overflow-y-auto",
			children: hidden.map((item) => /* @__PURE__ */ jsx("li", { children: renderItem(item, indexOf(item)) }, getKey(item)))
		})
	})] });
}
/**
* A single row of items that keeps what fits and puts the rest behind a "+N" button opening a popover. `items`, `getKey` and
* `renderItem` are required; `collapseFrom="start"` hides leading items instead, `maxVisible` caps the row, `renderOverflow` replaces
* the "+N". Renders a `<ul role="list">` of `<li>`s (`render` draws the list as another element).
*/
function OverflowList({ items, getKey, renderItem, renderOverflow, gap = 4, maxVisible, collapseFrom = "end", overflowLabel = defaultOverflowLabel, onOverflowChange, className, style, render, ...props }) {
	const keys = items.map(getKey);
	const overflow = useOverflow({
		count: items.length,
		shapeKey: keys.join("\n"),
		collapseFrom,
		maxVisible,
		getKey: (index) => keys[index] ?? null,
		onOverflowChange
	});
	const hidden = items.filter((_, index) => overflow.isHidden(index));
	const label = overflowLabel(hidden.length);
	const indexOf = (item) => items.indexOf(item);
	const control = hidden.length > 0 ? /* @__PURE__ */ jsx("li", {
		role: "listitem",
		"data-slot": "overflow-list-overflow",
		className: "flex shrink-0 items-center",
		children: renderOverflow ? renderOverflow(hidden, {
			ref: overflow.focusReserveRef,
			label
		}) : /* @__PURE__ */ jsx(DefaultOverflow, {
			hidden,
			label,
			triggerRef: overflow.focusReserveRef,
			getKey,
			renderItem,
			indexOf
		})
	}, "overflow") : null;
	const shown = items.flatMap((item, index) => overflow.isHidden(index) ? [] : [/* @__PURE__ */ jsx("li", {
		role: "listitem",
		...overflow.itemProps(index),
		className: "flex shrink-0 items-center",
		children: renderItem(item, index)
	}, keys[index])]);
	const reserveCopy = renderOverflow ? renderOverflow([...items], {
		ref: () => {},
		label: overflowLabel(items.length)
	}) : /* @__PURE__ */ jsxs(Button, {
		size: "xs",
		variant: "ghost",
		className: "min-w-6 tabular-nums",
		tabIndex: -1,
		children: ["+", items.length]
	});
	return useRender({
		defaultTagName: "ul",
		render,
		ref: overflow.rootRef,
		props: mergeProps({
			role: "list",
			className: cn("relative m-0 flex min-w-0 list-none flex-nowrap items-center p-0", className),
			style: {
				gap,
				...style
			},
			children: /* @__PURE__ */ jsxs(Fragment, { children: [
				collapseFrom === "start" ? control : null,
				shown,
				collapseFrom === "end" ? control : null,
				/* @__PURE__ */ jsx("li", {
					"aria-hidden": "true",
					inert: true,
					"data-slot": "overflow-list-measure",
					className: "pointer-events-none invisible absolute start-0 top-0 size-0 overflow-hidden",
					children: /* @__PURE__ */ jsxs("div", {
						ref: overflow.measureRef,
						className: "flex items-center [&>*]:shrink-0",
						style: { gap },
						children: [items.map((item, index) => /* @__PURE__ */ jsx("div", {
							...overflow.measureItemProps(index),
							className: "flex items-center",
							children: renderItem(item, index)
						}, keys[index])), /* @__PURE__ */ jsx("div", {
							...overflow.measureReserveProps,
							className: "flex items-center",
							children: reserveCopy
						})]
					})
				})
			] })
		}, props),
		state: {
			slot: "overflow-list",
			overflowing: hidden.length > 0 || void 0,
			collapseFrom
		}
	});
}
//#endregion
export { OverflowList };
