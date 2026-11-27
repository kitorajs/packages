import { readOwnField } from "../ui/editable-cell.js";
import { createHistory } from "@kitora/collab/core";
//#region src/state/edit-history.ts
/**
* Undo and redo of the datagrid's edits, on the collab kit's command history (`createHistory` from
* `@kitora/collab/core`, never a second history). A tracked change is recorded after its write succeeded,
* as one `Command` whose `do` and `undo` write the after- and before-patches of every row it touched through
* the provider's `updateRow` (optimistic, so the row moves at once and rolls back on a rejected write).
*
* Tracked: an inline edit (one step), a paste (one step over every row it wrote), a bulk edit (one step; its
* undo writes each row's own previous value with `updateRow`, since `bulkUpdate` sets one value for all).
* Not tracked: filter, sort, column and view changes, row reorder, delete and duplicate.
*
* Failure: when an undo or redo write is rejected, the history drops that entry and every entry after it
* (`truncate`, they no longer describe the data), and `onFailure` hears "Undo failed: <message>". The optimistic
* layer has already put the row back to what the adapter holds.
*/
/** The default number of undo steps a grid keeps. */
const DATAGRID_HISTORY_LIMIT = 100;
const messageOf = (error) => error instanceof Error ? error.message : String(error);
/**
* Creates a grid edit history on the collab kit's command history; undo and redo write each row's patches through `write`, and a rejected write drops that step and the ones after it.
*/
function createEditHistory({ limit = 100, write, onFailure }) {
	const history = createHistory({
		limit,
		mergeWindowMs: 0
	});
	/** Set for the length of one undo or redo: what to do when one of its writes is rejected. */
	let failing = null;
	const run = (writes, side) => {
		const fail = failing;
		Promise.all(writes.map((w) => write(w.rowId, w[side]))).catch((error) => fail?.(error));
	};
	const steer = (kind) => {
		const { index, canUndo, canRedo } = history.getSnapshot();
		if (kind === "Undo" ? !canUndo : !canRedo) return;
		const keep = kind === "Undo" ? index - 1 : index;
		let reported = false;
		failing = (error) => {
			if (reported) return;
			reported = true;
			history.truncate(keep);
			onFailure(`${kind} failed: ${messageOf(error)}`);
		};
		try {
			if (kind === "Undo") history.undo();
			else history.redo();
		} finally {
			failing = null;
		}
	};
	return {
		track(label, writes) {
			if (writes.length === 0) return;
			const copy = writes.map((w) => ({ ...w }));
			history.record({
				label,
				do: () => run(copy, "after"),
				undo: () => run(copy, "before")
			});
		},
		undo: () => steer("Undo"),
		redo: () => steer("Redo"),
		clear: () => history.clear(),
		getSnapshot: () => history.getSnapshot(),
		subscribe: (listener) => history.subscribe(listener)
	};
}
/** A column's current value as its editor sees it: `meta.edit.read`, else the row's own `[col.id]` field. */
function editValueOf(row, col) {
	const read = col.meta?.edit?.read;
	return (read ? read(row) : readOwnField(row, col.id)) ?? null;
}
/**
* The patch that puts `columns` of `row` back as they are now: each column's `meta.edit.patch` of its current
* value, merged. A column without `meta.edit` adds nothing (it was never written).
*/
function beforePatchOf(row, columns) {
	return columns.reduce((acc, col) => col.meta?.edit ? {
		...acc,
		...col.meta.edit.patch(editValueOf(row, col))
	} : acc, {});
}
/** "Edit Status", "Paste 12 cells", "Bulk edit Priority (8 rows)". */
const historyLabel = {
	edit: (column) => `Edit ${column}`,
	paste: (cells) => `Paste ${cells} ${cells === 1 ? "cell" : "cells"}`,
	bulkEdit: (column, rows) => `Bulk edit ${column} (${rows} ${rows === 1 ? "row" : "rows"})`
};
/**
* Writes a planned paste through `update` (the provider's optimistic `updateRow`) and records the rows that
* were written as one undo step, so `DataGrid` and `DataGridVirtual` track a paste the same way.
*/
function pasteWriter(update, history, columns) {
	return async (plan) => {
		if (!update) return;
		const results = await Promise.allSettled(plan.writes.map((w) => update(w.rowId, w.patch)));
		const written = plan.writes.filter((_, i) => results[i]?.status === "fulfilled");
		history?.track(historyLabel.paste(written.reduce((n, w) => n + w.columnIds.length, 0)), written.map((w) => ({
			rowId: w.rowId,
			before: beforePatchOf(w.row, columns.filter((c) => w.columnIds.includes(c.id))),
			after: w.patch
		})));
	};
}
//#endregion
export { DATAGRID_HISTORY_LIMIT, beforePatchOf, createEditHistory, editValueOf, historyLabel, pasteWriter };
