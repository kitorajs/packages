//#region src/dom/shift.ts
const ZERO = {
	x: 0,
	y: 0
};
function start(r, axis) {
	return axis === "y" ? r.top : r.left;
}
function end(r, axis) {
	return axis === "y" ? r.top + r.height : r.left + r.width;
}
function along(axis, delta) {
	return axis === "y" ? {
		x: 0,
		y: delta
	} : {
		x: delta,
		y: 0
	};
}
/**
* The index the source would land at in its own list for `op` (the same rule
* as `applyMove`: positions count without the source), or null when `op`
* leaves this list, names a target that is not in it, or is a combine (`inside`).
*/
function projectedIndex(items, sourceId, op) {
	if (!op || op.to.position === "inside" || op.to.target === null) return null;
	const from = items.findIndex((i) => i.id === sourceId);
	const target = items.findIndex((i) => i.id === op.to.target);
	if (from < 0 || target < 0) return null;
	const slot = op.to.position === "after" ? target + 1 : target;
	return slot > from ? slot - 1 : slot;
}
/**
* Offsets per item id for the source at `from` landing at `to`; ids without
* an entry stay put. The source's own entry is where its box moves to (the
* placeholder's spot in `clone` feedback).
*/
function shiftOffsets(items, from, to, axis) {
	const out = /* @__PURE__ */ new Map();
	const source = items[from];
	if (!source || to === from || to < 0 || to >= items.length) return out;
	if (to > from) {
		const next = items[from + 1];
		const pitch = next ? start(next.rect, axis) - start(source.rect, axis) : 0;
		for (let i = from + 1; i <= to; i++) {
			const item = items[i];
			if (item) out.set(item.id, along(axis, -pitch));
		}
		const last = items[to];
		out.set(source.id, last ? along(axis, end(last.rect, axis) - end(source.rect, axis)) : ZERO);
	} else {
		const prev = items[from - 1];
		const pitch = prev ? end(source.rect, axis) - end(prev.rect, axis) : 0;
		for (let i = to; i < from; i++) {
			const item = items[i];
			if (item) out.set(item.id, along(axis, pitch));
		}
		const first = items[to];
		out.set(source.id, first ? along(axis, start(first.rect, axis) - start(source.rect, axis)) : ZERO);
	}
	return out;
}
/** Two edges closer than this (px) count as aligned when telling a line from a wrapping grid. */
const ALIGN_TOLERANCE = 1;
/**
* True when the items wrap onto more than one row AND more than one column (a
* CSS grid or a wrapping flex row, D35). A vertical list shares its lefts, a
* horizontal one its tops; only a grid has both kinds of break, and there the
* per-axis model is wrong, so the slot model (`slotOffsets`) takes over.
*/
function isWrapping(items) {
	const first = items[0];
	if (!first) return false;
	const rows = items.some((i) => Math.abs(i.rect.top - first.rect.top) > ALIGN_TOLERANCE);
	const cols = items.some((i) => Math.abs(i.rect.left - first.rect.left) > ALIGN_TOLERANCE);
	return rows && cols;
}
/**
* Where a foreign item dropped by `op` lands in `items` (a list it did not
* start in): the slot before or after its target, or null when the op names
* no item of this list (a drop on the column itself goes to its end, which
* moves nobody) or combines (`inside`).
*/
function insertionSlot(items, op) {
	if (!op || op.to.position === "inside" || op.to.target === null) return null;
	const at = items.findIndex((i) => i.id === op.to.target);
	if (at < 0) return null;
	return op.to.position === "after" ? at + 1 : at;
}
/** The space between consecutive items along `axis`; 0 for a list of one. */
function itemGap(items, axis) {
	const a = items[0];
	const b = items[1];
	return a && b ? Math.max(0, start(b.rect, axis) - end(a.rect, axis)) : 0;
}
/**
* A line list the source LEFT (kanban, D38): the items after `from` close the
* hole by the source's pitch. The source itself gets no entry (the presenter
* hides its placeholder instead).
*/
function removeOffsets(items, from, axis) {
	const out = /* @__PURE__ */ new Map();
	const source = items[from];
	const next = items[from + 1];
	if (!source || !next) return out;
	const pitch = start(next.rect, axis) - start(source.rect, axis);
	for (let i = from + 1; i < items.length; i++) {
		const item = items[i];
		if (item) out.set(item.id, along(axis, -pitch));
	}
	return out;
}
/**
* A line list a foreign item is ENTERING at `slot` (kanban, D38; palette copy,
* D39): the items from `slot` on make room by the incoming item's `size` plus
* the list's own gap, so variable sizes still line up (D37).
*/
function insertOffsets(items, slot, size, axis) {
	const out = /* @__PURE__ */ new Map();
	const pitch = size + itemGap(items, axis);
	for (let i = Math.max(0, slot); i < items.length; i++) {
		const item = items[i];
		if (item) out.set(item.id, along(axis, pitch));
	}
	return out;
}
/**
* The box of slot `k` of a grid whose first `items.length` slots are the
* items' boxes; slots past the end continue the last row, wrapping to a new
* row when the next box would cross the grid's right edge.
*/
function slotRect(items, k) {
	const at = items[k];
	if (at) return at.rect;
	const last = items.at(-1);
	const first = items[0];
	const second = items[1];
	if (!last || !first) return null;
	const stepX = second && Math.abs(second.rect.top - first.rect.top) <= ALIGN_TOLERANCE ? second.rect.left - first.rect.left : last.rect.width;
	const rowBreak = items.find((i) => i.rect.top - first.rect.top > ALIGN_TOLERANCE);
	const stepY = rowBreak ? rowBreak.rect.top - first.rect.top : last.rect.height;
	const right = Math.max(...items.map((i) => i.rect.left + i.rect.width));
	let rect = last.rect;
	for (let i = items.length; i <= k; i++) {
		const nextLeft = rect.left + stepX;
		rect = nextLeft + rect.width > right + ALIGN_TOLERANCE ? {
			...rect,
			left: first.rect.left,
			top: rect.top + stepY
		} : {
			...rect,
			left: nextLeft
		};
	}
	return rect;
}
/**
* The slot model (wrapping grids, D35): `next` is the order the slots will
* hold, as ids; every item of `items` that lands in another slot moves to that
* slot's box. It covers a reorder (`next` a permutation), the source leaving
* (`next` without it) and a foreign item entering (`next` with an id that is
* not in `items`, which gets no entry). Uniform cells are assumed, as in any
* grid that wraps.
*/
function slotOffsets(items, next) {
	const out = /* @__PURE__ */ new Map();
	const byId = new Map(items.map((item) => [item.id, item]));
	next.forEach((id, k) => {
		const item = byId.get(id);
		const slot = slotRect(items, k);
		if (!item || !slot) return;
		const dx = slot.left - item.rect.left;
		const dy = slot.top - item.rect.top;
		if (dx !== 0 || dy !== 0) out.set(id, {
			x: dx,
			y: dy
		});
	});
	return out;
}
/**
* Swap mode (D36): the target takes the source's box and the source's
* placeholder takes the target's; nothing else moves. Works across lists
* because both boxes are viewport rects.
*/
function swapOffsets(source, target) {
	return /* @__PURE__ */ new Map([[target.id, {
		x: source.rect.left - target.rect.left,
		y: source.rect.top - target.rect.top
	}], [source.id, {
		x: target.rect.left - source.rect.left,
		y: target.rect.top - source.rect.top
	}]]);
}
//#endregion
export { insertOffsets, insertionSlot, isWrapping, itemGap, projectedIndex, removeOffsets, shiftOffsets, slotOffsets, swapOffsets };
