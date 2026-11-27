//#region src/core/selection.ts
/** How a click changes the selection: replace it, toggle one item, or extend a range from the anchor. */
const SELECT_MODES = [
	"replace",
	"toggle",
	"range"
];
/** Nothing selected. */
const EMPTY_SELECTION = {
	ids: [],
	anchor: null
};
/** The platform convention: Shift extends a range, Ctrl or Cmd toggles, a plain click replaces. */
function selectModeFor(keys) {
	if (keys.shift) return "range";
	if (keys.ctrl || keys.meta) return "toggle";
	return "replace";
}
/** `ids` restricted to `order` and sorted by it. */
function inOrder(ids, order) {
	const set = new Set(ids);
	return order.filter((id) => set.has(id));
}
/**
* The selection after a click on `id` in the list `order`. Ids outside
* `order` are dropped first (one list per selection, see the file header); a
* range without an anchor in `order` selects `id` alone.
*/
function nextSelection(state, id, mode, order) {
	if (!order.includes(id)) return state;
	const current = inOrder(state.ids, order);
	if (mode === "replace") return {
		ids: [id],
		anchor: id
	};
	if (mode === "toggle") return {
		ids: current.includes(id) ? current.filter((x) => x !== id) : inOrder([...current, id], order),
		anchor: id
	};
	const anchor = state.anchor !== null && order.includes(state.anchor) ? state.anchor : null;
	if (anchor === null) return {
		ids: [id],
		anchor: id
	};
	const a = order.indexOf(anchor);
	const b = order.indexOf(id);
	return {
		ids: order.slice(Math.min(a, b), Math.max(a, b) + 1),
		anchor
	};
}
/**
* The batch a press on `id` drags: the whole selection (list order) when `id`
* is part of it, else `id` alone, which is what every file manager does when
* you drag an unselected item next to a selection.
*/
function batchFor(state, id) {
	return state.ids.includes(id) ? state.ids : [id];
}
//#endregion
export { EMPTY_SELECTION, SELECT_MODES, batchFor, nextSelection, selectModeFor };
