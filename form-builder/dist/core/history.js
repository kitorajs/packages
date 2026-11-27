//#region src/core/history.ts
/** Most undo steps kept; older ones drop off the bottom. */
const HISTORY_LIMIT = 200;
/** A history with `present` and no steps to undo or redo. */
function createHistory(present) {
	return {
		past: [],
		present,
		future: [],
		mergeKey: null
	};
}
/** Record `next` as the new present. The same value (no change) is ignored. */
function commit(h, next, mergeKey) {
	if (next === h.present) return h;
	if (mergeKey !== void 0 && mergeKey === h.mergeKey) return {
		...h,
		present: next,
		future: []
	};
	const past = [...h.past, h.present];
	return {
		past: past.length > 200 ? past.slice(past.length - 200) : past,
		present: next,
		future: [],
		mergeKey: mergeKey ?? null
	};
}
/** Step back one snapshot; the same history when there is nothing to undo. */
function undo(h) {
	if (h.past.length === 0) return h;
	return {
		past: h.past.slice(0, -1),
		present: h.past[h.past.length - 1],
		future: [h.present, ...h.future],
		mergeKey: null
	};
}
/** Step forward one undone snapshot; the same history when there is nothing to redo. */
function redo(h) {
	if (h.future.length === 0) return h;
	return {
		past: [...h.past, h.present],
		present: h.future[0],
		future: h.future.slice(1),
		mergeKey: null
	};
}
/** Replace everything (an import, a template): undoable back to what was there. */
function reset(h, next) {
	return commit({
		...h,
		mergeKey: null
	}, next);
}
//#endregion
export { HISTORY_LIMIT, commit, createHistory, redo, reset, undo };
