"use client";
import { useDataGridUI } from "../ui-provider.js";
import * as React from "react";
//#region src/state/use-page-selection.ts
/** See {@link DataGridPageSelection}. `rowIds` are the ids of the rows on the page, in order. */
function useDataGridPageSelection(rowIds) {
	const { setSelectedIds, isSelected, toggleSelected } = useDataGridUI();
	const allSelected = rowIds.length > 0 && rowIds.every((id) => isSelected(id));
	const someSelected = !allSelected && rowIds.some((id) => isSelected(id));
	const toggleAll = (next) => {
		if (next) setSelectedIds((prev) => Array.from(/* @__PURE__ */ new Set([...prev, ...rowIds])));
		else setSelectedIds((prev) => prev.filter((id) => !rowIds.includes(id)));
	};
	const anchorRef = React.useRef(null);
	const toggleRow = (rowId, next, rowIndex) => {
		toggleSelected(rowId, next);
		anchorRef.current = rowIndex;
	};
	return {
		allSelected,
		someSelected,
		toggleAll,
		toggleRow,
		onRowSelectClick: React.useCallback((rowId, rowIndex, e) => {
			if (e.shiftKey && anchorRef.current != null) {
				const start = Math.min(anchorRef.current, rowIndex);
				const end = Math.max(anchorRef.current, rowIndex);
				const rangeIds = [];
				for (let i = start; i <= end; i++) {
					const id = rowIds[i];
					if (id) rangeIds.push(id);
				}
				setSelectedIds((prev) => Array.from(/* @__PURE__ */ new Set([...prev, ...rangeIds])));
				return true;
			}
			if (e.metaKey || e.ctrlKey) {
				toggleSelected(rowId);
				anchorRef.current = rowIndex;
				return true;
			}
			anchorRef.current = rowIndex;
			return false;
		}, [
			rowIds,
			setSelectedIds,
			toggleSelected
		])
	};
}
/**
* The sort a header click asks for: an unsorted column sorts ascending, an ascending one descending, a
* descending one drops its rule. The click replaces any other rule, as `<DataGrid>`'s headers do; pass the result to
* `setSort` (it takes an updater).
*/
function cycleHeaderSort(prev, fieldId) {
	const current = prev.find((s) => s.fieldId === fieldId);
	if (!current) return [{
		fieldId,
		direction: "asc"
	}];
	if (current.direction === "asc") return [{
		fieldId,
		direction: "desc"
	}];
	return prev.filter((s) => s.fieldId !== fieldId);
}
//#endregion
export { cycleHeaderSort, useDataGridPageSelection };
