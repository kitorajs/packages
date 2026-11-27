"use client";
import * as React from "react";
//#region src/keyboard/use-selection-mode.ts
/**
* `useDataGridSelectMode` — Google-Photos-style "select mode" derived
* from the live selection count.
*
*   - count > 0  →  selectMode = true
*   - count = 0  →  selectMode = false
*
* Pure derivation, no side effects, no DOM. Works for any layout
* (table / cards / kanban / media-grid / custom). Use the returned
* `enter / exit / reset` to override the auto behavior (e.g. an
* Apple-Photos-style explicit toolbar toggle).
*
* Most layouts can simply pass `useDataGridUI().selectedIds.length`.
*/
/** Derives a "select mode" flag from the selection count (on while anything is selected), with an explicit override for a toolbar toggle. */
function useDataGridSelectMode(selectedCount) {
	const [explicitMode, setExplicitMode] = React.useState(null);
	return {
		selectMode: explicitMode ?? selectedCount > 0,
		enter: () => setExplicitMode(true),
		exit: () => setExplicitMode(false),
		reset: () => setExplicitMode(null)
	};
}
//#endregion
export { useDataGridSelectMode };
