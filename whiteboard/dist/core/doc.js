//#region src/core/doc.ts
/** A document with no shapes. */
const EMPTY_DOC = {
	shapes: {},
	order: []
};
/** Shapes in paint order. */
function shapesInOrder(doc) {
	return doc.order.flatMap((id) => {
		const s = doc.shapes[id];
		return s ? [s] : [];
	});
}
/** Build a document from shapes, painted in the order given (first = bottom). */
function docFromShapes(shapes) {
	return {
		shapes: Object.fromEntries(shapes.map((s) => [s.id, s])),
		order: shapes.map((s) => s.id)
	};
}
/** Add shapes on top of the paint order; a shape whose id already exists is replaced and moved to the top. */
function addShapes(doc, shapes) {
	if (shapes.length === 0) return doc;
	const next = { ...doc.shapes };
	for (const s of shapes) next[s.id] = s;
	return {
		shapes: next,
		order: [...doc.order.filter((id) => !shapes.some((s) => s.id === id)), ...shapes.map((s) => s.id)]
	};
}
/** Replace shapes by id; ids not in the document are ignored. */
function updateShapes(doc, shapes) {
	let changed = false;
	const next = { ...doc.shapes };
	for (const s of shapes) if (next[s.id] && next[s.id] !== s) {
		next[s.id] = s;
		changed = true;
	}
	return changed ? {
		shapes: next,
		order: doc.order
	} : doc;
}
/** Apply `fn` to each listed shape. */
function mapShapes(doc, ids, fn) {
	const out = [];
	for (const id of ids) {
		const s = doc.shapes[id];
		if (s) out.push(fn(s));
	}
	return updateShapes(doc, out);
}
/** Remove the shapes with these ids. */
function removeShapes(doc, ids) {
	if (ids.size === 0) return doc;
	const next = {};
	for (const [id, s] of Object.entries(doc.shapes)) if (!ids.has(id)) next[id] = s;
	return {
		shapes: next,
		order: doc.order.filter((id) => !ids.has(id))
	};
}
/** The four z-order moves, as named in menus. */
const Z_MOVES = [
	"toFront",
	"forward",
	"backward",
	"toBack"
];
/**
* Reorder the selected shapes. `forward` / `backward` step each selected shape one place past its
* nearest unselected neighbour, keeping the selection's own relative order; `toFront` / `toBack` move
* the whole selection to an end.
*/
function reorder(doc, ids, move) {
	const picked = doc.order.filter((id) => ids.has(id));
	if (picked.length === 0) return doc;
	const rest = doc.order.filter((id) => !ids.has(id));
	if (move === "toFront") return {
		...doc,
		order: [...rest, ...picked]
	};
	if (move === "toBack") return {
		...doc,
		order: [...picked, ...rest]
	};
	const order = [...doc.order];
	const step = move === "forward" ? 1 : -1;
	const indices = order.map((id, i) => ids.has(id) ? i : -1).filter((i) => i >= 0);
	if (step === 1) indices.reverse();
	for (const i of indices) {
		const j = i + step;
		const here = order[i];
		const there = order[j];
		if (here === void 0 || there === void 0 || ids.has(there)) continue;
		order[i] = there;
		order[j] = here;
	}
	return {
		...doc,
		order
	};
}
/** Ids of every shape in the same groups as `ids` (a click on one grouped shape selects its group). */
function expandGroups(doc, ids) {
	const out = /* @__PURE__ */ new Set();
	const groups = /* @__PURE__ */ new Set();
	for (const id of ids) {
		const s = doc.shapes[id];
		if (!s) continue;
		out.add(id);
		if (s.groupId) groups.add(s.groupId);
	}
	if (groups.size > 0) {
		for (const s of Object.values(doc.shapes)) if (s.groupId && groups.has(s.groupId)) out.add(s.id);
	}
	return out;
}
/** Put the listed shapes in one new group (an existing group among them is absorbed). */
function group(doc, ids, groupId) {
	if (ids.size < 2) return doc;
	return mapShapes(doc, ids, (s) => ({
		...s,
		groupId
	}));
}
/** Take the listed shapes out of their groups. */
function ungroup(doc, ids) {
	return mapShapes(doc, ids, (s) => s.groupId ? {
		...s,
		groupId: void 0
	} : s);
}
//#endregion
export { EMPTY_DOC, Z_MOVES, addShapes, docFromShapes, expandGroups, group, mapShapes, removeShapes, reorder, shapesInOrder, ungroup, updateShapes };
