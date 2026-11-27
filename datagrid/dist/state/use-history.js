"use client";
import { useDataGrid } from "../provider.js";
import * as React from "react";
//#region src/state/use-history.ts
/**
* `useDataGridHistory()` — the grid's edit history as the collab kit's `HistorySource` snapshot (`entries`,
* `index`, `canUndo`, `canRedo`) plus `undo` and `redo`, for a toolbar (`DataGridUndoRedo`) or a history list.
* `enabled` is false when the provider has no history (`history={false}`, or an adapter without `updateRow`);
* the snapshot is then empty and `undo` / `redo` do nothing.
*/
const EMPTY = {
	entries: [],
	index: 0,
	canUndo: false,
	canRedo: false
};
const noSubscribe = () => () => {};
const emptySnapshot = () => EMPTY;
/** Reads the grid's edit history (entries, `canUndo`, `canRedo`) with `undo` and `redo`, for a toolbar or a history list. */
function useDataGridHistory() {
	const { history } = useDataGrid();
	const snapshot = React.useSyncExternalStore(history ? history.subscribe : noSubscribe, history ? history.getSnapshot : emptySnapshot, emptySnapshot);
	const undo = React.useCallback(() => history?.undo(), [history]);
	const redo = React.useCallback(() => history?.redo(), [history]);
	return {
		...snapshot,
		enabled: history !== null,
		undo,
		redo
	};
}
//#endregion
export { useDataGridHistory };
