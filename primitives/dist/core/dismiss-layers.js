//#region src/core/dismiss-layers.ts
/** Creates one model. One per overlay stack; a module-level default serves standalone parts (`react/`). */
function createDismissLayers() {
	/** Insertion order is the activation order: re-activating deletes and re-inserts. */
	const records = /* @__PURE__ */ new Map();
	const listeners = /* @__PURE__ */ new Set();
	function notify() {
		for (const listener of listeners) listener();
	}
	function childrenOf(id) {
		return [...records.values()].filter((r) => r.parentId === id);
	}
	function subtree(id) {
		if (!records.has(id)) return [];
		return [...childrenOf(id).toReversed().flatMap((child) => subtree(child.id)), id];
	}
	function top(filter) {
		const wanted = (r) => r.active && (filter ? filter(r.id) : true);
		const last = [...records.values()].findLast(wanted);
		if (!last) return null;
		return subtree(last.id).find((lid) => lid !== last.id && wanted(records.get(lid))) ?? last.id;
	}
	function assertNoLoop(id, parentId) {
		for (let cursor = parentId; cursor !== null; cursor = records.get(cursor)?.parentId ?? null) if (cursor === id) throw new Error(`dismiss layers: ${id} cannot be nested in itself`);
	}
	return {
		add: (id, options = {}) => {
			if (records.has(id)) throw new Error(`dismiss layers: duplicate layer ${id}`);
			const parentId = options.parentId ?? null;
			assertNoLoop(id, parentId);
			records.set(id, {
				id,
				parentId,
				active: options.active ?? true
			});
			notify();
		},
		setParent: (id, parentId) => {
			const rec = records.get(id);
			if (!rec || rec.parentId === parentId) return;
			assertNoLoop(id, parentId);
			rec.parentId = parentId;
			notify();
		},
		setActive: (id, active) => {
			const rec = records.get(id);
			if (!rec || rec.active === active) return;
			rec.active = active;
			if (active) {
				records.delete(id);
				records.set(id, rec);
			}
			notify();
		},
		remove: (id) => {
			const doomed = subtree(id);
			if (doomed.length === 0) return;
			for (const gone of doomed) records.delete(gone);
			notify();
		},
		has: (id) => records.has(id),
		isActive: (id) => records.get(id)?.active ?? false,
		parentOf: (id) => records.get(id)?.parentId ?? null,
		top,
		isTop: (id) => top() === id,
		subtree,
		ancestors: (id) => {
			const out = [];
			for (let cursor = records.get(id)?.parentId ?? null; cursor !== null; cursor = records.get(cursor)?.parentId ?? null) out.push(cursor);
			return out;
		},
		isWithin: (id, ancestorId) => id === ancestorId || subtree(ancestorId).includes(id),
		ids: () => [...records.keys()],
		subscribe: (listener) => {
			listeners.add(listener);
			return () => {
				listeners.delete(listener);
			};
		}
	};
}
/**
* The outside-press decision for ONE layer: is a press outside it? A press is inside a layer when it is
* inside the layer's own region or the region of any layer nested in it, so a popover portaled out of a
* dialog never counts as "outside the dialog". `isInsideRegion` answers for a single layer id (the DOM
* layer checks element containment); this function owns the nesting rule.
*/
function isOutsidePress(layers, id, isInsideRegion) {
	return !layers.subtree(id).some(isInsideRegion);
}
/** The layer an outside press goes to: the top-most active layer when the press is outside it, else null (the press was inside the top layer or its children, so nothing dismisses). */
function outsidePressTarget(layers, isInsideRegion) {
	const top = layers.top();
	return top !== null && isOutsidePress(layers, top, isInsideRegion) ? top : null;
}
/** The layer an Escape goes to: the top-most active layer. A layer behind it never sees the key. */
function escapeTarget(layers) {
	return layers.top();
}
//#endregion
export { createDismissLayers, escapeTarget, isOutsidePress, outsidePressTarget };
