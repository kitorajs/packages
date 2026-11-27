//#region src/core/moves.ts
/** Thrown by the apply helpers for an op they cannot apply honestly (setup errors, not runtime data). */
var MoveOpError = class extends Error {
	name = "MoveOpError";
};
/** True when the op drops items onto one of themselves: applying it changes nothing. */
function isSelfDrop(op) {
	return op.to.target !== null && op.ids.includes(op.to.target);
}
/** `items` with the element at `from` moved to `to` (indices clamped); the classic `arrayMove`. */
function arrayMove(items, from, to) {
	const next = [...items];
	if (from < 0 || from >= next.length) return next;
	const [moved] = next.splice(from, 1);
	if (moved === void 0) return next;
	next.splice(Math.max(0, Math.min(to, next.length)), 0, moved);
	return next;
}
/** `items` with the elements at `a` and `b` exchanged; out-of-range indices return a copy unchanged. */
function arraySwap(items, a, b) {
	const next = [...items];
	const first = next[a];
	const second = next[b];
	if (first === void 0 || second === void 0) return next;
	next[a] = second;
	next[b] = first;
	return next;
}
/** The items being moved (in list order) and the list without them, for a move; the list unchanged for copy / link. */
function pick(items, op, idOf) {
	const ids = new Set(op.ids);
	return {
		picked: items.filter((item) => ids.has(idOf(item))),
		rest: op.operation === "move" ? items.filter((item) => !ids.has(idOf(item))) : [...items]
	};
}
/** What actually gets inserted: the picked items for a move, their duplicates for copy / link. */
function inserted(picked, op, options) {
	if (op.operation === "move") return [...picked];
	const duplicate = options?.duplicate;
	if (!duplicate) throw new MoveOpError(`applyMove: a "${op.operation}" drop needs options.duplicate to make the new item`);
	const operation = op.operation;
	return picked.map((item) => duplicate(item, operation));
}
/**
* The index in `list` where an op's items go. A missing target (removed while
* the drag or the commit was in flight) means the end of the list: the drop
* still lands in the container the user chose.
*/
function insertionIndex(list, op, idOf) {
	if (op.to.target === null) return list.length;
	if (op.to.position === "inside") throw new MoveOpError("applyMove: position \"inside\" nests into the target; flat lists cannot hold it (use the tree helpers)");
	const at = list.findIndex((item) => idOf(item) === op.to.target);
	if (at < 0) return list.length;
	return op.to.position === "before" ? at : at + 1;
}
/**
* The flat list after `op`, when source and destination are the same list.
* Pure; returns a new array. A self-drop or an op naming no item of the list
* returns a copy unchanged. Swap ops exchange the dragged item and the target.
*/
function applyMove(items, op, idOf, options) {
	if (op.strategy === "swap") return swapIn(items, op, idOf);
	if (isSelfDrop(op) && op.operation === "move") return [...items];
	const { picked, rest } = pick(items, op, idOf);
	if (picked.length === 0) return [...items];
	const at = insertionIndex(rest, op, idOf);
	const next = [...rest];
	next.splice(at, 0, ...inserted(picked, op, options));
	return next;
}
function swapIn(items, op, idOf) {
	const [source] = op.ids;
	const target = op.to.target;
	if (op.ids.length !== 1 || source === void 0 || target === null) throw new MoveOpError("applyMove: a swap needs exactly one dragged item and a target");
	const a = items.findIndex((item) => idOf(item) === source);
	const b = items.findIndex((item) => idOf(item) === target);
	return a < 0 || b < 0 ? [...items] : arraySwap(items, a, b);
}
/**
* The layout after `op`, across containers (kanban, D38). Containers the op
* does not touch keep their array identity, so a memoised column does not
* re-render. Same-container ops delegate to `applyMove`.
*/
function applyMoveAcross(layout, op, idOf, options) {
	const fromKey = op.from.container;
	const toKey = op.to.container;
	const source = layout[fromKey] ?? [];
	if (fromKey === toKey) return {
		...layout,
		[toKey]: applyMove(source, op, idOf, options)
	};
	const dest = layout[toKey] ?? [];
	if (op.strategy === "swap") return swapAcross(layout, op, idOf, source, dest);
	const { picked, rest } = pick(source, op, idOf);
	if (picked.length === 0) return { ...layout };
	const at = insertionIndex(dest, op, idOf);
	const nextDest = [...dest];
	nextDest.splice(at, 0, ...inserted(picked, op, options));
	return {
		...layout,
		[fromKey]: rest,
		[toKey]: nextDest
	};
}
function swapAcross(layout, op, idOf, source, dest) {
	const [sourceId] = op.ids;
	const targetId = op.to.target;
	if (op.ids.length !== 1 || sourceId === void 0 || targetId === null) throw new MoveOpError("applyMoveAcross: a swap needs exactly one dragged item and a target");
	const a = source.findIndex((item) => idOf(item) === sourceId);
	const b = dest.findIndex((item) => idOf(item) === targetId);
	const first = source[a];
	const second = dest[b];
	if (first === void 0 || second === void 0) return { ...layout };
	const nextSource = [...source];
	const nextDest = [...dest];
	nextSource[a] = second;
	nextDest[b] = first;
	return {
		...layout,
		[op.from.container]: nextSource,
		[op.to.container]: nextDest
	};
}
//#endregion
export { MoveOpError, applyMove, applyMoveAcross, arrayMove, arraySwap, isSelfDrop };
