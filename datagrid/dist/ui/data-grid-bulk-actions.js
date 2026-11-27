"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Trash2 } from "lucide-react";
import { BulkActionBar } from "@kitora/ui/bulk-action-bar";
import { ToolbarButton } from "@kitora/ui/toolbar";
//#region src/ui/data-grid-bulk-actions.tsx
/**
* Floating bulk-action bar visible when `selectedIds.length > 0`. Built-in
* "Delete" button hides when the adapter doesn't implement `bulkDelete`.
* It is a `ToolbarButton` (same ghost/sm look as a `Button`) so it is a stop
* of the bar's arrow-key order; extra actions in `children` join that order
* when they are `ToolbarButton`s too.
*/
function DataGridBulkActions({ children, hideDelete, total }) {
	const { mutators, totalCount } = useDataGrid();
	const { selectedIds, setSelectedIds } = useDataGridUI();
	const handleDelete = mutators.bulkDelete ? async () => {
		await mutators.bulkDelete(selectedIds);
		setSelectedIds([]);
	} : null;
	return /* @__PURE__ */ jsxs(BulkActionBar, {
		count: selectedIds.length,
		total: total ?? totalCount ?? 0,
		onClear: () => setSelectedIds([]),
		children: [children, !hideDelete && handleDelete ? /* @__PURE__ */ jsxs(ToolbarButton, {
			size: "sm",
			variant: "ghost",
			className: "text-destructive hover:text-destructive",
			onClick: handleDelete,
			children: [/* @__PURE__ */ jsx(Trash2, {}), "Delete"]
		}) : null]
	});
}
//#endregion
export { DataGridBulkActions };
