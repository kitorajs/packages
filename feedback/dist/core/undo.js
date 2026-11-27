//#region src/core/undo.ts
/** Where an undo window stands: still open, committed, or undone. */
const UNDO_OUTCOMES = [
	"pending",
	"committed",
	"undone"
];
/** Opens an undo window: exactly one of `commit` (after `delay` or on `flush`) or `undo` runs, once. */
function openUndoWindow({ delay = Number.POSITIVE_INFINITY, commit, undo, setTimeout: set = (fn, ms) => Number(globalThis.setTimeout(fn, ms)), clearTimeout: clear = (h) => globalThis.clearTimeout(h) }) {
	let outcome = "pending";
	const settle = (to) => {
		if (outcome !== "pending") return false;
		outcome = to;
		if (handle !== void 0) clear(handle);
		if (to === "committed") commit();
		else undo();
		return true;
	};
	const handle = Number.isFinite(delay) ? set(() => settle("committed"), delay) : void 0;
	return {
		undo: () => settle("undone"),
		flush: () => settle("committed"),
		outcome: () => outcome
	};
}
//#endregion
export { UNDO_OUTCOMES, openUndoWindow };
