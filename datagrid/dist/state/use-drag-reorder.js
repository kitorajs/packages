"use client";
import { isRowReorderNoOp, useRowReorderDnd } from "./use-row-reorder-dnd.js";
//#region src/state/use-drag-reorder.ts
/**
* useDataGridRowDragReorder — layout-agnostic drag-to-reorder with the
* small "N rows" pill as the drag preview.
*
* Since the DnD-kit migration this is a thin preset over
* `useRowReorderDnd` (see that file for the engine, the batch rule and the
* invariants): `preview: 'pill'`, whole-row drag. It used to be native
* HTML5 DnD; the kit's pointer and keyboard sensors replace it, so the same
* hook now also drags by keyboard, announces, auto-scrolls and cancels on
* Escape.
*
* Behavior:
*
*   • Each row / card is both a drag source AND a drop target.
*   • If the dragged row is part of the active selection → the whole
*     selection moves (in view order). Else just the dragged row.
*   • Drop side ("before" vs "after") is the pointer's half of the
*     hovered row: top / bottom (`vertical`) or left / right
*     (`horizontal`). `dropMark` reports it for the layout to paint.
*
* Dispatch contract:
*
*   `onMove(ids, beforeRowId)` is invoked once when the drop commits.
*   `beforeRowId` semantics:
*       'before' side → land in front of the target row.
*       'after'  side → land in front of the target's NEXT sibling
*                       (or `null` if the target was the last row).
*   No-op drops never call it.
*
* Usage: spread `itemProps(rowId)` on each row (it carries a `ref`).
*/
/**
* Drag-to-reorder rows or cards with a small "N rows" pill as the preview; a selected row drags the whole selection, and `onMove` gets the ids and the row they land before.
*/
function useDataGridRowDragReorder({ enabled, rowIds, selectedIds, orientation, onMove, noun = "row", mode = "whole-row" }) {
	return useRowReorderDnd({
		enabled,
		rowIds,
		selectedIds,
		orientation,
		onMove,
		noun,
		mode,
		preview: "pill"
	});
}
/**
* Returns true iff moving `ids` to land in front of `beforeRowId` would
* leave the live order unchanged. Exposed for tests + power users who
* want to suppress their own redundant dispatches.
*/
function isNoOp(ids, beforeRowId, rowIds) {
	return isRowReorderNoOp(ids, beforeRowId, rowIds);
}
/**
* Standard adapter dispatch helper — picks the best mutator for the
* move based on what the adapter implements. Use in your `onMove`
* callback when you don't need anything custom.
*
*   const dispatch = useDispatchRowMove(useDataGrid())
*   // ...
*   onMove: (ids, beforeId) => dispatch(ids, beforeId),
*
* Priority: `bulkMoveRows(ids, beforeId)` > N × `moveRow(id, beforeId)`.
* No-op if neither mutator is available.
*/
function dispatchRowMove(mutators, ids, beforeRowId) {
	if (ids.length === 0) return;
	if (ids.length > 1 && mutators.bulkMoveRows) {
		mutators.bulkMoveRows(ids, beforeRowId);
		return;
	}
	if (mutators.moveRow) {
		let prevAnchor = beforeRowId;
		Promise.resolve().then(async () => {
			for (const id of ids) {
				await mutators.moveRow(id, prevAnchor);
				prevAnchor = id;
			}
		});
	}
}
//#endregion
export { dispatchRowMove, isNoOp, useDataGridRowDragReorder };
