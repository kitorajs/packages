"use client";
import { useRowReorderDnd } from "../../state/use-row-reorder-dnd.js";
//#region src/layouts/media-grid/use-drag-reorder.ts
/**
* MediaGrid - Drag-to-reorder.
*
* A preset over the datagrid's shared `useRowReorderDnd` (the in-repo DnD
* kit, `@kitora/dnd`). Each card is a drag source AND a drop target; the
* pointer's left / right half of the hovered card decides "drop before" vs
* "drop after", emitted as a `beforeRowId` for the adapter's `moveRow` /
* `bulkMoveRows` mutator. The dragged card itself follows the pointer; a
* multi-select batch shows as a stack with a count badge.
*
* Selection-aware: if the dragged card is part of the active selection,
* the whole selection moves (in grid order); otherwise just that card.
*
* Spread `cardProps(rowId)` on each card's wrapper (it carries a `ref`).
*/
/** Drag-to-reorder for media grid cards: the pointer's side of the hovered card decides before or after, and a selected card drags the whole selection. */
function useMediaGridDragReorder({ enabled, rowIds, selectedIds, onMove }) {
	const { dropMark, itemProps, isDragSource } = useRowReorderDnd({
		enabled,
		rowIds,
		selectedIds,
		orientation: "horizontal",
		onMove,
		preview: "clone"
	});
	return {
		dropMark,
		cardProps: itemProps,
		isDragSource
	};
}
//#endregion
export { useMediaGridDragReorder };
