//#region src/core/selection.ts
/** How a view selects: not at all, one item, or many. */
const SELECTION_MODES = [
	"none",
	"single",
	"multiple"
];
/** Clicking or pressing Space/Enter on `id`. Single mode replaces (or clears when `allowEmpty` and it was selected). */
function toggleSelection(selected, id, mode, allowEmpty = false) {
	if (mode === "none") return [...selected];
	const has = selected.includes(id);
	if (mode === "single") return has ? allowEmpty ? [] : [id] : [id];
	return has ? selected.filter((s) => s !== id) : [...selected, id];
}
/**
* Shift+click / Shift+arrow: selects every enabled id between `anchor` and
* `target` in `order` (both inclusive) on top of what is selected. Without an
* anchor in `order` it selects `target` alone.
*/
function selectRange(selected, order, anchor, target, isDisabled = () => false) {
	const to = order.indexOf(target);
	const from = anchor === null ? -1 : order.indexOf(anchor);
	if (to < 0) return [...selected];
	const [lo, hi] = from < 0 ? [to, to] : from < to ? [from, to] : [to, from];
	const out = [...selected];
	for (let i = lo; i <= hi; i++) {
		const id = order[i];
		if (id !== void 0 && !isDisabled(id) && !out.includes(id)) out.push(id);
	}
	return out;
}
/** Ctrl/Cmd+A: every enabled id, or none when all of them are already selected. */
function toggleAll(selected, order, isDisabled = () => false) {
	const enabled = order.filter((id) => !isDisabled(id));
	return enabled.every((id) => selected.includes(id)) ? selected.filter((id) => !enabled.includes(id)) : [.../* @__PURE__ */ new Set([...selected, ...enabled])];
}
//#endregion
export { SELECTION_MODES, selectRange, toggleAll, toggleSelection };
