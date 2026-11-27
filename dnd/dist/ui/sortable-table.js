"use client";
import { A11Y_POLICY_ATTR } from "../dom/env.js";
import { useRovingFocus } from "../react/roving.js";
import { DndProvider, useSortable, useSortableState } from "../react/kit.js";
import { DragHandle } from "./drag-handle.js";
import { MoveMenu } from "./move-menu.js";
import { GAP_COLLISION } from "./sortable-list.js";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/sortable-table.tsx
const CELL_CLASS = "px-2 py-1 align-middle";
/** One body row: a sortable item dragged by the grip in its first cell. */
function Row({ row, id, index, container, table, roving }) {
	const disabled = table.isDisabled?.(row) ?? false;
	const { ref, isDragging } = useSortable({
		id,
		container,
		index,
		data: id,
		disabled,
		dropDisabled: false
	});
	const label = table.itemLabel?.(row) ?? id;
	const focus = roving.itemProps(id);
	return /* @__PURE__ */ jsxs("tr", {
		ref,
		"data-item": id,
		"data-dnd-label": label,
		"aria-disabled": disabled || void 0,
		className: cn("border-t bg-card data-[dnd-pressing]:bg-accent", disabled && "opacity-60", table.rowClassName?.(row, {
			index,
			isDragging
		})),
		children: [/* @__PURE__ */ jsx("td", {
			className: "w-7 py-0 pr-0 pl-1 align-middle",
			children: /* @__PURE__ */ jsxs("span", {
				className: "inline-flex items-center",
				children: [/* @__PURE__ */ jsx(DragHandle, {
					disabled,
					label: `Drag ${label}`,
					...focus
				}), table.keyboard === "menu" && !disabled ? /* @__PURE__ */ jsx(MoveMenu, {
					id,
					label,
					tabIndex: focus.tabIndex
				}) : null]
			})
		}), table.columns.map((c) => /* @__PURE__ */ jsx("td", {
			className: cn(CELL_CLASS, c.className),
			children: c.cell(row)
		}, c.id))]
	});
}
/** A semantic table whose body rows reorder by drag and keyboard; see the file header. */
function SortableTable(props) {
	const generated = useId();
	const container = props.id ?? generated;
	const { items, onMove } = useSortableState({
		items: props.items,
		defaultItems: props.defaultItems,
		getId: props.getId,
		onItemsChange: props.onItemsChange
	});
	const ids = items.map(props.getId);
	const roving = useRovingFocus(ids, { orientation: "vertical" });
	return /* @__PURE__ */ jsx(DndProvider, {
		collision: GAP_COLLISION,
		...props.providerProps,
		onMove,
		children: /* @__PURE__ */ jsxs("table", {
			className: cn("w-full border-collapse overflow-hidden rounded-lg border text-[13px]", props.className),
			children: [
				/* @__PURE__ */ jsx("caption", {
					className: "sr-only",
					children: props.label
				}),
				/* @__PURE__ */ jsx("thead", {
					className: "bg-muted/50 text-left text-xs text-muted-foreground",
					children: /* @__PURE__ */ jsxs("tr", { children: [/* @__PURE__ */ jsx("th", {
						scope: "col",
						className: "w-7",
						children: /* @__PURE__ */ jsx("span", {
							className: "sr-only",
							children: "Reorder"
						})
					}), props.columns.map((c) => /* @__PURE__ */ jsx("th", {
						scope: "col",
						className: cn(CELL_CLASS, "font-medium", c.className),
						children: c.header
					}, c.id))] })
				}),
				/* @__PURE__ */ jsx("tbody", {
					[A11Y_POLICY_ATTR]: props.keyboard ?? "grab-arrow",
					onKeyDown: roving.onKeyDown,
					onFocus: roving.onFocus,
					children: items.map((row, index) => {
						const id = props.getId(row);
						return /* @__PURE__ */ jsx(Row, {
							row,
							id,
							index,
							container,
							table: props,
							roving
						}, id);
					})
				})
			]
		})
	});
}
//#endregion
export { SortableTable };
