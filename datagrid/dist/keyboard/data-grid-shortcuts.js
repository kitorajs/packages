"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useShortcuts } from "./use-shortcuts.js";
import "react";
//#region src/keyboard/data-grid-shortcuts.tsx
/**
* Wires every grid-level keyboard shortcut to the matching UI provider
* action. Drop in once inside both providers.
*
*   /  → focus search
*   f  → open filter picker (via `useDataGridUI().setFilterPickerOpen`)
*   ?  → open shortcuts help
*   s  → caller-supplied `onOpenSort`  (default no-op — the dropdown
*         opens itself on click; we don't have a ref-based trigger yet)
*   v  → caller-supplied `onOpenViews`
*   c  → caller-supplied `onOpenColumns`
*
* Returns `null` — pure side-effect component.
*/
function DataGridShortcuts({ searchInputRef, disabled, onOpenColumns, onOpenSort, onOpenViews }) {
	const ui = useDataGridUI();
	useShortcuts({
		onSlash: disabled?.slash ? void 0 : () => searchInputRef?.current?.focus(),
		onF: disabled?.f ? void 0 : () => ui.setFilterPickerOpen(true),
		onQuestion: disabled?.question ? void 0 : () => ui.setShortcutsHelpOpen(true),
		onS: disabled?.s ? void 0 : onOpenSort,
		onV: disabled?.v ? void 0 : onOpenViews,
		onC: disabled?.c ? void 0 : onOpenColumns
	});
	return null;
}
//#endregion
export { DataGridShortcuts };
