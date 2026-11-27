"use client";
import { useDataGrid } from "../provider.js";
import { Copy, Pencil, Trash2 } from "lucide-react";
//#region src/actions/use-default-row-actions.ts
/**
* Auto-derived row-level actions from the adapter's mutator capabilities.
*
*   - `Edit`      — only when `onEdit` is supplied (the adapter provides
*                   the mutator; the consumer provides the form)
*   - `Duplicate` — when `mutators.duplicateRow` exists
*   - `Delete`    — when `mutators.deleteRow` exists; opens ConfirmDialog
*
* Use this for both the ellipsis menu and the context menu to keep
* behaviour consistent without hand-wiring per row.
*/
function useDefaultRowActions(options = {}) {
	const { mutators, getRowId } = useDataGrid();
	const { hideEdit, onEdit, hideDuplicate, hideDelete, rowLabel } = options;
	return (row) => {
		const items = [];
		const id = getRowId(row);
		const label = rowLabel?.(row) ?? id;
		if (!hideEdit && onEdit) items.push({
			label: "Edit",
			icon: Pencil,
			onAction: () => onEdit(row)
		});
		if (!hideDuplicate && mutators.duplicateRow) items.push({
			label: "Duplicate",
			icon: Copy,
			onAction: async () => {
				await mutators.duplicateRow(id);
			}
		});
		if (!hideDelete && mutators.deleteRow) items.push({
			label: "Delete",
			icon: Trash2,
			destructive: true,
			confirm: {
				title: `Delete ${label}?`,
				message: "This action cannot be undone.",
				confirmLabel: "Delete",
				destructive: true,
				onConfirm: async () => {
					await mutators.deleteRow(id);
				}
			}
		});
		return items;
	};
}
//#endregion
export { useDefaultRowActions };
