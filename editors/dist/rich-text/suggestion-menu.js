"use client";
import { useId, useLayoutEffect, useMemo, useRef, useSyncExternalStore } from "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { AnchoredPopover, EnsureOverlayUi, persistentProps, virtualAnchor } from "@kitora/overlay";
//#region src/rich-text/suggestion-menu.tsx
/** Gap between the trigger text and the menu, in px. */
const MENU_GAP = 4;
/**
* Where the caret rectangle is before Tiptap reports one: an empty box at the viewport origin.
* Made on demand, never at module load: `DOMRect` does not exist on the server, and this module
* is imported during SSR.
*/
const noRect = () => new DOMRect(0, 0, 0, 0);
/** A type-ahead menu for one suggestion store. Renders nothing while closed. */
function SuggestionMenu({ store, label, itemKey, renderItem, groupOf, empty = "No matches", className }) {
	const snapshot = useSyncExternalStore(store.subscribe, store.get, store.get);
	const menu = useRef(null);
	const id = useId();
	const anchor = useMemo(() => virtualAnchor.fromRect(() => store.get().rect ?? noRect()), [store]);
	useLayoutEffect(() => {
		menu.current?.querySelector("[aria-selected='true']")?.scrollIntoView({ block: "nearest" });
	}, [snapshot.active]);
	if (!snapshot.open) return null;
	let lastGroup;
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(AnchoredPopover, {
		anchor,
		open: true,
		name: label,
		side: "bottom",
		align: "start",
		sideOffset: MENU_GAP,
		initialFocus: false,
		escapeBehavior: "bubble",
		dismiss: {
			escape: false,
			outside: false
		},
		className: cn("w-64 max-w-none min-w-0 gap-0 p-0", className),
		children: /* @__PURE__ */ jsxs("div", {
			ref: menu,
			role: "listbox",
			"aria-label": label,
			id,
			tabIndex: -1,
			...persistentProps,
			onMouseDown: (event) => event.preventDefault(),
			className: "max-h-72 overflow-y-auto p-1",
			children: [
				snapshot.items.length === 0 ? /* @__PURE__ */ jsx("div", {
					className: "px-2 py-1.5 text-muted-foreground",
					children: empty
				}) : null,
				snapshot.items.map((item, index) => {
					const group = groupOf?.(item);
					const heading = group !== void 0 && group !== lastGroup ? group : null;
					lastGroup = group;
					const active = index === snapshot.active;
					return /* @__PURE__ */ jsxs("div", { children: [heading ? /* @__PURE__ */ jsx("div", {
						className: "px-2 pt-1.5 pb-0.5 text-[11px] font-medium text-muted-foreground",
						children: heading
					}) : null, /* @__PURE__ */ jsx("div", {
						role: "option",
						"aria-selected": active,
						"data-active": active ? "" : void 0,
						tabIndex: -1,
						onMouseMove: () => active ? void 0 : store.highlight(index),
						onClick: () => store.select(item),
						onKeyDown: (event) => {
							if (event.key !== "Enter" && event.key !== " ") return;
							event.preventDefault();
							store.select(item);
						},
						className: cn("flex cursor-default items-center gap-2 rounded-md px-2 py-1", active && "bg-accent text-accent-foreground"),
						children: renderItem(item, active)
					})] }, itemKey(item));
				}),
				/* @__PURE__ */ jsxs("span", {
					className: "sr-only",
					"aria-live": "polite",
					children: [
						snapshot.items.length,
						" ",
						snapshot.items.length === 1 ? "suggestion" : "suggestions"
					]
				})
			]
		})
	}) });
}
//#endregion
export { SuggestionMenu };
