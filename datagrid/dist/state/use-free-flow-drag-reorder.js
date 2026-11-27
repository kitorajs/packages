"use client";
import { useRowReorderDnd } from "./use-row-reorder-dnd.js";
//#region src/state/use-free-flow-drag-reorder.ts
/** Drag-to-reorder where the dragged row itself follows the pointer (a stacked clone for a batch), from anywhere on the row or only from a grip. */
function useDataGridFreeFlowDragReorder({ enabled, rowIds, selectedIds, orientation, onMove, cloneMaxWidth, mode = "whole-row" }) {
	return {
		...useRowReorderDnd({
			enabled,
			rowIds,
			selectedIds,
			orientation,
			onMove,
			mode,
			cloneMaxWidth,
			preview: "clone"
		}),
		dragOverlay: null
	};
}
//#endregion
export { useDataGridFreeFlowDragReorder };
