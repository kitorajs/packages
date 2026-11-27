"use client";
import { pointerNear } from "../core/collision.js";
import { A11Y_POLICY_ATTR } from "../dom/env.js";
import { useRovingFocus } from "../react/roving.js";
import { DndProvider, useSortable, useSortableState } from "../react/kit.js";
import { DragHandle } from "./drag-handle.js";
import { DropIndicator } from "./drop-indicator.js";
import { MoveMenu } from "./move-menu.js";
import { useId } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
//#region src/ui/sortable-list.tsx
/** How the drop slot shows: siblings make room (`gap`, the kit's default) or a line on the hovered item (`line`). */
const SORTABLE_INDICATORS = ["gap", "line"];
/** List orientations; `horizontal` is a tab strip or a toolbar. */
const SORTABLE_ORIENTATIONS = ["vertical", "horizontal"];
/** Gap between items in px; matches `gap-1` (lists) and `gap-1.5` (grids) below, and centres the line indicator in it. */
const LIST_GAP_PX = 4;
const GRID_GAP_PX = 6;
/** Collision for the presets: pointer-within, with a slack that bridges the gap between items (see `pointerNear`). */
const GAP_COLLISION = /* @__PURE__ */ pointerNear(12);
/** Default grid cell width, px (`cellWidth`). */
const DEFAULT_CELL_WIDTH = 96;
const ITEM_CLASS = "relative flex min-h-7 items-center gap-1 rounded-md border bg-card px-2 text-[13px] select-none data-[dnd-pressing]:ring-2 data-[dnd-pressing]:ring-primary/40 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";
/** One sortable item; registration and state come from `useSortable`. */
function Item({ item, id, index, container, layout, base, roving }) {
	const disabled = base.isDisabled?.(item) ?? false;
	const axis = layout.kind === "list" ? layout.axis : "x";
	const direction = layout.kind === "list" ? layout.dir : void 0;
	const { ref, isDragging, position } = useSortable({
		id,
		container,
		index,
		data: id,
		disabled,
		dropDisabled: false,
		axis,
		direction,
		strategy: base.strategy
	});
	const handle = base.handle === true;
	const focus = roving.itemProps(id);
	const label = base.itemLabel?.(item) ?? id;
	return /* @__PURE__ */ jsxs("li", {
		ref,
		"data-item": id,
		"data-dnd-label": label,
		"data-disabled": disabled || void 0,
		...handle ? {} : focus,
		className: cn(ITEM_CLASS, !handle && !disabled && "cursor-grab", disabled && "cursor-not-allowed opacity-60", layout.kind === "grid" && "min-h-16 justify-center", base.itemClassName),
		children: [
			handle ? /* @__PURE__ */ jsx(DragHandle, {
				disabled,
				label: `Drag ${label}`,
				className: "-ml-1",
				...focus
			}) : null,
			base.renderItem(item, {
				index,
				isDragging,
				position,
				disabled
			}),
			disabled ? /* @__PURE__ */ jsx("span", {
				className: "sr-only",
				children: ", locked"
			}) : null,
			base.keyboard === "menu" && !disabled ? /* @__PURE__ */ jsx(MoveMenu, {
				id,
				label,
				tabIndex: focus.tabIndex
			}) : null,
			base.indicator === "line" ? /* @__PURE__ */ jsx(DropIndicator, {
				position,
				axis,
				direction,
				gap: layout.kind === "grid" ? GRID_GAP_PX : LIST_GAP_PX
			}) : null
		]
	});
}
/** The shared body of both presets. */
function SortableCollection({ base, layout }) {
	const generated = useId();
	const container = base.id ?? generated;
	const { items, onMove } = useSortableState({
		items: base.items,
		defaultItems: base.defaultItems,
		getId: base.getId,
		onItemsChange: base.onItemsChange
	});
	const line = base.indicator === "line";
	const presentation = base.providerProps?.presentation ?? (line ? { indicator: "none" } : {});
	const style = layout.kind === "grid" ? { gridTemplateColumns: `repeat(auto-fill, minmax(${layout.cellWidth}px, 1fr))` } : void 0;
	const ids = items.map(base.getId);
	const roving = useRovingFocus(ids, {
		orientation: layout.kind === "grid" ? "both" : layout.axis === "y" ? "vertical" : "horizontal",
		dir: layout.kind === "list" ? layout.dir : void 0
	});
	return /* @__PURE__ */ jsx(DndProvider, {
		collision: GAP_COLLISION,
		...base.providerProps,
		presentation,
		onMove,
		children: /* @__PURE__ */ jsx("ul", {
			"aria-label": base.label,
			[A11Y_POLICY_ATTR]: base.keyboard ?? "grab-arrow",
			onKeyDown: roving.onKeyDown,
			onFocus: roving.onFocus,
			"data-sortable": layout.kind,
			dir: layout.kind === "list" ? layout.dir : void 0,
			style,
			className: cn(layout.kind === "grid" ? "grid gap-1.5" : layout.axis === "y" ? "flex flex-col gap-1" : "flex flex-row gap-1 overflow-x-auto", "rounded-lg border bg-muted/30 p-1", base.className),
			children: items.map((item, index) => {
				const id = base.getId(item);
				return /* @__PURE__ */ jsx(Item, {
					item,
					id,
					index,
					container,
					layout,
					base,
					roving
				}, id);
			})
		})
	});
}
/** A styled sortable list, vertical or horizontal; see the file header. */
function SortableList({ orientation = "vertical", dir, ...base }) {
	return /* @__PURE__ */ jsx(SortableCollection, {
		base,
		layout: {
			kind: "list",
			axis: orientation === "vertical" ? "y" : "x",
			dir
		}
	});
}
/** A styled sortable wrapping grid (D35), shift or swap (D36); see the file header. */
function SortableGrid({ cellWidth = 96, ...base }) {
	return /* @__PURE__ */ jsx(SortableCollection, {
		base,
		layout: {
			kind: "grid",
			cellWidth
		}
	});
}
//#endregion
export { DEFAULT_CELL_WIDTH, GAP_COLLISION, SORTABLE_INDICATORS, SORTABLE_ORIENTATIONS, SortableGrid, SortableList };
