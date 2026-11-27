"use client";
import { useVirtualList } from "../react/virtual.js";
import { cn } from "./styles.js";
import { createContext, useContext, useImperativeHandle } from "react";
import { jsx } from "react/jsx-runtime";
//#region src/ui/virtual-list.tsx
const Ctx = /* @__PURE__ */ createContext(null);
/** The list state for parts written by the app; throws outside `VirtualList.Root`. */
function useVirtualListContext() {
	const ctx = useContext(Ctx);
	if (ctx === null) throw new Error("VirtualList parts must be inside <VirtualList.Root>.");
	return ctx;
}
/** Default viewport height in px. */
const DEFAULT_HEIGHT = 320;
/** The scroll viewport of a `VirtualList`: owns the list state and gives it to the parts inside. */
function Root({ "aria-label": label, height = DEFAULT_HEIGHT, handleRef, className, children, ...options }) {
	const list = useVirtualList(options);
	useImperativeHandle(handleRef, () => ({
		scrollToIndex: list.scrollToIndex,
		scrollToOffset: list.scrollToOffset
	}), [list.scrollToIndex, list.scrollToOffset]);
	return /* @__PURE__ */ jsx(Ctx.Provider, {
		value: list,
		children: /* @__PURE__ */ jsx("div", {
			ref: list.viewportRef,
			role: "region",
			"aria-label": label,
			tabIndex: 0,
			"data-measured": list.measured || void 0,
			style: { height },
			className: cn("relative overflow-auto overscroll-contain rounded-lg border border-border bg-background text-[13px] outline-none focus-visible:ring-2 focus-visible:ring-ring", className),
			children: typeof children === "function" ? children(list) : children
		})
	});
}
/** The spacer of a `VirtualList`, sized to every row's total height; calls its child function for each mounted row. */
function Content({ className, children }) {
	const list = useVirtualListContext();
	return /* @__PURE__ */ jsx("div", {
		role: "list",
		"data-count": list.layout.count,
		style: { height: list.total },
		className: cn("relative w-full", className),
		children: list.items.map((item) => children(item))
	});
}
/** One row of a `VirtualList`, placed at its offset; measured for its height when the list has `estimateSize`. */
function Item({ item, className, style, children }) {
	const list = useVirtualListContext();
	return /* @__PURE__ */ jsx("div", {
		ref: list.measured ? list.measureElement : void 0,
		role: "listitem",
		"data-index": item.index,
		"aria-posinset": item.index + 1,
		"aria-setsize": list.layout.count,
		style: {
			position: "absolute",
			top: 0,
			left: 0,
			right: 0,
			transform: `translateY(${item.start}px)`,
			height: list.measured ? void 0 : item.size,
			...style
		},
		className: cn("flex items-center px-2", className),
		children
	});
}
/** Root > Content > Item, built only from the public parts. */
function VirtualListPreset({ renderItem, itemClassName, ...root }) {
	return /* @__PURE__ */ jsx(Root, {
		...root,
		children: /* @__PURE__ */ jsx(Content, { children: (item) => /* @__PURE__ */ jsx(Item, {
			item,
			className: itemClassName,
			children: renderItem(item.index, item)
		}, item.key) })
	});
}
/** See the file header. */
const VirtualList = /* @__PURE__ */ Object.assign(VirtualListPreset, {
	Root,
	Content,
	Item
});
//#endregion
export { VirtualList, Content as VirtualListContent, Item as VirtualListItem, Root as VirtualListRoot, useVirtualListContext };
