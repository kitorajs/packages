//#region src/core/history.ts
/** How many undo steps are kept unless the host asks for more. */
const DEFAULT_HISTORY_LIMIT = 200;
/** Start a history at `present` with nothing to undo or redo. */
const createHistory = (present) => ({
	past: [],
	present,
	future: []
});
/** Record `next` as a new step; the redo branch is dropped. A no-op when nothing changed. */
function pushHistory(h, next, limit = 200) {
	if (next === h.present) return h;
	const past = [...h.past, h.present];
	return {
		past: past.length > limit ? past.slice(past.length - limit) : past,
		present: next,
		future: []
	};
}
/** Replace the present without recording a step (live drag frames). */
const replacePresent = (h, next) => next === h.present ? h : {
	...h,
	present: next
};
/** Step back one snapshot; unchanged when there is nothing to undo. */
function undo(h) {
	const prev = h.past.at(-1);
	if (prev === void 0) return h;
	return {
		past: h.past.slice(0, -1),
		present: prev,
		future: [h.present, ...h.future]
	};
}
/** Step forward one undone snapshot; unchanged when there is nothing to redo. */
function redo(h) {
	const [next, ...future] = h.future;
	if (next === void 0) return h;
	return {
		past: [...h.past, h.present],
		present: next,
		future
	};
}
/** Whether there is a step to undo. */
const canUndo = (h) => h.past.length > 0;
/** Whether there is a step to redo. */
const canRedo = (h) => h.future.length > 0;
//#endregion
export { DEFAULT_HISTORY_LIMIT, canRedo, canUndo, createHistory, pushHistory, redo, replacePresent, undo };
