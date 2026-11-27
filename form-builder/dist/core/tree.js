import { ROOT_ID, isContainer } from "./types.js";
import { parseCondition, toExpr } from "./conditions.js";
//#region src/core/tree.ts
/** Where the item with `id` lives in `doc` (searched depth first), or null when there is none. */
function findItem(doc, id) {
	const walk = (items, parentId) => {
		for (const [index, item] of items.entries()) {
			if (item.id === id) return {
				item,
				parentId,
				index
			};
			if (isContainer(item)) {
				const hit = walk(item.children, item.id);
				if (hit) return hit;
			}
		}
		return null;
	};
	return walk(doc.items, ROOT_ID);
}
/** The children of a container id (`ROOT_ID` = the top level); null when the id is no container. */
function childrenOf(doc, containerId) {
	if (containerId === "root") return doc.items;
	const hit = findItem(doc, containerId);
	return hit && isContainer(hit.item) ? hit.item.children : null;
}
/** The kind of a container id: `"root"`, `"section"`, `"step"`, or null for no container. */
function containerKind(doc, containerId) {
	if (containerId === "root") return "root";
	const hit = findItem(doc, containerId);
	return hit && isContainer(hit.item) ? hit.item.kind : null;
}
/** True when the top level is a wizard (holds at least one step). */
function isWizard(doc) {
	return doc.items.some((i) => i.kind === "step");
}
/**
* May an item of `kind` be placed in `containerId`? `movingId` is the item being
* moved (so a wizard's only step can still be reordered, and a container is never
* dropped into itself or its own subtree).
*/
function canPlace(doc, kind, containerId, movingId) {
	const where = containerKind(doc, containerId);
	if (where === null) return false;
	if (movingId !== void 0 && (movingId === containerId || isInside(doc, containerId, movingId))) return false;
	switch (where) {
		case "root": {
			const others = doc.items.filter((i) => i.id !== movingId);
			const wizard = others.some((i) => i.kind === "step");
			if (kind === "step") return others.length === 0 || wizard;
			return !wizard;
		}
		case "step": return kind !== "step";
		case "section": return kind === "field" || kind === "raw";
	}
}
/** Is `id` somewhere below `ancestorId`? */
function isInside(doc, id, ancestorId) {
	const anc = findItem(doc, ancestorId);
	if (!anc || !isContainer(anc.item)) return false;
	const walk = (items) => items.some((i) => i.id === id || isContainer(i) && walk(i.children));
	return walk(anc.item.children);
}
/** Replace the children of `containerId` through `fn`. */
function mapChildren(doc, containerId, fn) {
	if (containerId === "root") return {
		...doc,
		items: fn(doc.items)
	};
	const walk = (items) => items.map((i) => {
		if (!isContainer(i)) return i;
		if (i.id === containerId) return withChildren(i, fn(i.children));
		return withChildren(i, walk(i.children));
	});
	return {
		...doc,
		items: walk(doc.items)
	};
}
function withChildren(c, children) {
	return {
		...c,
		children
	};
}
const clampIndex = (index, length) => Math.max(0, Math.min(index, length));
/** Insert `item` at `index` of `containerId`; the same doc when placement is refused. */
function insertItem(doc, item, containerId, index) {
	if (!canPlace(doc, item.kind, containerId)) return doc;
	return mapChildren(doc, containerId, (items) => {
		const at = clampIndex(index, items.length);
		return [
			...items.slice(0, at),
			item,
			...items.slice(at)
		];
	});
}
/** Remove the item `id` (and its subtree). */
function removeItem(doc, id) {
	const hit = findItem(doc, id);
	if (!hit) return doc;
	return mapChildren(doc, hit.parentId, (items) => items.filter((i) => i.id !== id));
}
/**
* Move `id` to `index` of `containerId`, where `index` counts the target list
* BEFORE the item leaves it (the drop position the user saw). The same doc when
* placement is refused or nothing changes.
*/
function moveItem(doc, id, containerId, index) {
	const hit = findItem(doc, id);
	if (!hit || !canPlace(doc, hit.item.kind, containerId, id)) return doc;
	let at = index;
	if (hit.parentId === containerId && hit.index < index) at -= 1;
	if (hit.parentId === containerId && hit.index === at) return doc;
	return insertItemUnchecked(removeItem(doc, id), hit.item, containerId, at);
}
function insertItemUnchecked(doc, item, containerId, index) {
	return mapChildren(doc, containerId, (items) => {
		const at = clampIndex(index, items.length);
		return [
			...items.slice(0, at),
			item,
			...items.slice(at)
		];
	});
}
/** Replace the item `id` with `fn(item)`; `fn` must keep the id and kind. */
function updateItem(doc, id, fn) {
	const hit = findItem(doc, id);
	if (!hit) return doc;
	return mapChildren(doc, hit.parentId, (items) => items.map((i) => i.id === id ? fn(i) : i));
}
/** Update a field's engine node. A no-op for other kinds. */
function updateField(doc, id, fn) {
	return updateItem(doc, id, (i) => i.kind === "field" ? {
		...i,
		node: fn(i.node)
	} : i);
}
/** Every field name in the document (fields only; raw nodes are opaque), in document order. */
function fieldNames(doc) {
	return allFields(doc).map((f) => f.node.name);
}
/** Every field item, in document order. */
function allFields(doc) {
	const out = [];
	const walk = (items) => {
		for (const i of items) if (i.kind === "field") out.push(i);
		else if (isContainer(i)) walk(i.children);
	};
	walk(doc.items);
	return out;
}
/** `base` if free, else `base2`, `base3` … (names must be unique: they are the payload keys). */
function uniqueName(taken, base) {
	const set = new Set(taken);
	const clean = toIdentifier(base) || "field";
	if (!set.has(clean)) return clean;
	for (let n = 2;; n++) if (!set.has(`${clean}${n}`)) return `${clean}${n}`;
}
/** "First name" → "firstName": a label as a camelCase payload key. */
function toIdentifier(text) {
	const joined = text.normalize("NFKD").replace(/[^A-Za-z0-9 ]+/g, " ").trim().split(/\s+/).filter(Boolean).map((w, i) => i === 0 ? w.toLowerCase() : w[0].toUpperCase() + w.slice(1).toLowerCase()).join("");
	return /^[0-9]/.test(joined) ? `f${joined}` : joined;
}
/** Duplicate `id` right after itself, with fresh ids and fresh unique names. Returns the doc and the copy's id. */
function duplicateItem(doc, id, newId) {
	const hit = findItem(doc, id);
	if (!hit) return {
		doc,
		copyId: null
	};
	const taken = new Set(fieldNames(doc));
	const clone = (item) => {
		switch (item.kind) {
			case "field": {
				const name = uniqueName(taken, item.node.name);
				taken.add(name);
				return {
					...item,
					id: newId(),
					node: {
						...item.node,
						name
					}
				};
			}
			case "section": return {
				...item,
				id: newId(),
				children: item.children.map(clone)
			};
			case "step": return {
				...item,
				id: newId(),
				node: {
					...item.node,
					id: uniqueStepId(doc, item.node.id)
				},
				children: item.children.map(clone)
			};
			case "raw": return {
				...item,
				id: newId()
			};
		}
	};
	const copy = clone(hit.item);
	return {
		doc: insertItemUnchecked(doc, copy, hit.parentId, hit.index + 1),
		copyId: copy.id
	};
}
/** A step id not used by another step. */
function uniqueStepId(doc, base) {
	return uniqueName(doc.items.flatMap((i) => i.kind === "step" ? [i.node.id] : []), base);
}
/**
* Turn a flat form into a wizard: the current top-level items move into one new
* step (a step cannot sit beside loose fields). Already a wizard: the same doc.
*/
function wrapInStep(doc, step) {
	if (isWizard(doc)) return doc;
	const loose = doc.items.filter((i) => i.kind !== "step");
	return {
		...doc,
		items: [{
			...step,
			children: [...step.children, ...loose]
		}]
	};
}
/**
* Rename a field and follow the rename everywhere the builder can read it:
* every simple condition (`visibleIf`, a conditional `required`) on any item
* that read the old name now reads the new one. Custom expressions are left
* alone (the builder never rewrites what it cannot parse).
*/
function renameField(doc, id, name) {
	const hit = findItem(doc, id);
	if (!hit || hit.item.kind !== "field") return doc;
	const old = hit.item.node.name;
	const renamed = updateField(doc, id, (n) => ({
		...n,
		name
	}));
	if (old === name || old === "") return renamed;
	const follow = (c) => {
		const s = parseCondition(c);
		return s && s.field === old ? toExpr({
			...s,
			field: name
		}) : c;
	};
	const walk = (items) => items.map((i) => {
		switch (i.kind) {
			case "field": {
				const visibleIf = follow(i.node.visibleIf);
				const required = typeof i.node.required === "boolean" || i.node.required === void 0 ? i.node.required : follow(i.node.required);
				return visibleIf === i.node.visibleIf && required === i.node.required ? i : {
					...i,
					node: {
						...i.node,
						visibleIf,
						required
					}
				};
			}
			case "section": return {
				...i,
				node: {
					...i.node,
					visibleIf: follow(i.node.visibleIf)
				},
				children: walk(i.children)
			};
			case "step": return {
				...i,
				node: {
					...i.node,
					visibleIf: follow(i.node.visibleIf)
				},
				children: walk(i.children)
			};
			case "raw": return i;
		}
	});
	return {
		...renamed,
		items: walk(renamed.items)
	};
}
//#endregion
export { allFields, canPlace, childrenOf, containerKind, duplicateItem, fieldNames, findItem, insertItem, isWizard, moveItem, removeItem, renameField, toIdentifier, uniqueName, uniqueStepId, updateField, updateItem, wrapInStep };
