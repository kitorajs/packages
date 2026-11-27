"use client";
import { useItemList } from "../react/item-list.js";
import { cn, mutedClass } from "./styles.js";
import { useCollectionsMessages } from "./messages.js";
import { createContext, useContext } from "react";
import { Fragment as Fragment$1, jsx, jsxs } from "react/jsx-runtime";
import { interpolate } from "@kitora/i18n/core";
import { Checkbox } from "@kitora/ui/checkbox";
import { Item, ItemContent, ItemTitle } from "@kitora/ui/item";
//#region src/ui/item-list.tsx
const ItemListContext = /* @__PURE__ */ createContext(null);
const RowContext = /* @__PURE__ */ createContext(null);
function useItemListContext(part) {
	const ctx = useContext(ItemListContext);
	if (!ctx) throw new Error(`<ItemList.${part}> must be rendered inside <ItemList.Root>.`);
	return ctx;
}
/** Default viewport height of a virtual list. */
const DEFAULT_VIRTUAL_HEIGHT = 320;
/** The scrolling `role="grid"` element; owns the state and hands it to the parts. */
function ItemListRoot({ id, height, className, style, children, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...options }) {
	const api = useItemList(options);
	const empty = api.rows.length === 0;
	const ctx = {
		virtual: api.virtual,
		measured: api.measured,
		empty,
		rowProps: (row) => api.rowProps(asTyped(row, api.rows)),
		rowState: (row) => api.rowState(asTyped(row, api.rows)),
		toggleRow: api.toggleRow,
		measureElement: api.measureElement
	};
	const content = typeof children === "function" ? children({
		rows: api.visibleRows,
		selected: api.selected,
		empty,
		rowState: api.rowState
	}) : children;
	return /* @__PURE__ */ jsx("div", {
		...api.rootProps,
		id,
		"aria-label": ariaLabel,
		"aria-labelledby": ariaLabelledBy,
		"data-empty": empty ? "" : void 0,
		className: cn("rounded-lg border border-border bg-background p-1 text-[13px] outline-none", api.virtual ? "overflow-auto overscroll-contain" : "overflow-y-auto overscroll-contain", className),
		style: api.virtual ? {
			height: height ?? DEFAULT_VIRTUAL_HEIGHT,
			...style
		} : {
			...height === void 0 ? null : { maxHeight: height },
			...style
		},
		children: /* @__PURE__ */ jsx(ItemListContext.Provider, {
			value: ctx,
			children: api.virtual ? /* @__PURE__ */ jsx("div", {
				role: "rowgroup",
				style: { height: api.total },
				className: "relative w-full",
				children: content
			}) : content
		})
	});
}
/** Finds the typed row for a part's base-typed row by its index (the same object the hook built). */
function asTyped(row, rows) {
	const typed = rows[row.index];
	if (!typed || typed.key !== row.key) throw new Error(`ItemList: row "${row.key}" is not one of this list's rows.`);
	return typed;
}
/** One `role="row"` with one `role="gridcell"` holding an `Item`; the row is the focus stop and carries the roving and `data-*` attributes. */
function ItemListRow({ row, className, variant, size, children }) {
	const ctx = useItemListContext("Row");
	const state = ctx.rowState(row);
	const placed = ctx.virtual ? {
		position: "absolute",
		top: 0,
		insetInline: 0,
		transform: `translateY(${row.start ?? 0}px)`,
		height: ctx.measured ? void 0 : row.size
	} : void 0;
	return /* @__PURE__ */ jsx("div", {
		...ctx.rowProps(row),
		ref: ctx.measured ? ctx.measureElement : void 0,
		style: placed,
		className: cn("block rounded-[var(--dk-list-radius,5px)] outline-none focus-visible:ring-2 focus-visible:ring-ring", className),
		children: /* @__PURE__ */ jsx("div", {
			role: "gridcell",
			className: ctx.virtual && !ctx.measured ? "h-full" : void 0,
			children: /* @__PURE__ */ jsx(RowContext.Provider, {
				value: { state },
				children: /* @__PURE__ */ jsx(Item, {
					interactive: state.selectionMode !== "none",
					selected: state.selected,
					disabled: state.disabled,
					variant,
					size,
					className: ctx.virtual && !ctx.measured ? "h-full" : void 0,
					children: typeof children === "function" ? children(state) : children
				})
			})
		})
	});
}
/**
* The selection checkbox of the enclosing row (multiple mode). It is a control of its own: it toggles this row and does
* not also run the row's click, it is reached with Left/Right from the row, and its name is "Select {row text}".
*/
function ItemListCheckbox({ className }) {
	const ctx = useItemListContext("Checkbox");
	const row = useContext(RowContext);
	const msg = useCollectionsMessages();
	if (!row) throw new Error("<ItemList.Checkbox> must be rendered inside <ItemList.Row>.");
	const { state } = row;
	if (!state.multiple) return null;
	return /* @__PURE__ */ jsx(Checkbox, {
		checked: state.selected,
		disabled: state.disabled,
		onCheckedChange: () => ctx.toggleRow(state.key),
		"aria-label": interpolate(msg.selectRow, { label: state.textValue }),
		className
	});
}
/** Shown only when the list has no rows: a row with one cell, so the grid keeps a valid structure. */
function ItemListEmpty({ className, children }) {
	if (!useItemListContext("Empty").empty) return null;
	return /* @__PURE__ */ jsx("div", {
		role: "row",
		children: /* @__PURE__ */ jsx("div", {
			role: "gridcell",
			className: cn("flex h-12 items-center justify-center px-2 text-[13px]", mutedClass, className),
			children
		})
	});
}
/** The convenience preset: Root + Empty + Row (Checkbox + your content), nothing else. */
function ItemListPreset({ renderItem, checkboxes = true, renderEmptyState, rowClassName, variant, size, "aria-label": label, "aria-labelledby": labelledBy, ...root }) {
	const msg = useCollectionsMessages();
	const name = labelledBy === void 0 ? { "aria-label": label ?? "" } : { "aria-labelledby": labelledBy };
	return /* @__PURE__ */ jsx(ItemListRoot, {
		...root,
		...name,
		children: ({ rows }) => /* @__PURE__ */ jsxs(Fragment$1, { children: [/* @__PURE__ */ jsx(ItemListEmpty, { children: renderEmptyState ? renderEmptyState() : msg.noItems }), rows.map((row) => /* @__PURE__ */ jsx(ItemListRow, {
			row,
			variant,
			size,
			className: rowClassName,
			children: (state) => /* @__PURE__ */ jsxs(Fragment$1, { children: [checkboxes ? /* @__PURE__ */ jsx(ItemListCheckbox, {}) : null, renderItem ? renderItem(row.item, state) : /* @__PURE__ */ jsx(ItemContent, { children: /* @__PURE__ */ jsx(ItemTitle, { children: state.textValue }) })] })
		}, row.key))] })
	});
}
/** `<ItemList …/>` is the preset; `ItemList.Root` / `.Row` / `.Checkbox` / `.Empty` are the parts it is built from. */
const ItemList = /* @__PURE__ */ Object.assign(ItemListPreset, {
	Root: ItemListRoot,
	Row: ItemListRow,
	Checkbox: ItemListCheckbox,
	Empty: ItemListEmpty
});
//#endregion
export { ItemList, ItemListCheckbox, ItemListEmpty, ItemListRoot, ItemListRow };
