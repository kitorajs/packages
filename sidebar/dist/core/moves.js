import { ancestorIds, findItem } from "./model.js";
//#region src/core/moves.ts
const isSectionId = (sections, id) => sections.some((s) => s.id === id);
/** The section that holds item `id` and the item's parent and index there; null for an unknown id. */
function locate(sections, id) {
	for (const section of sections) {
		const walk = (items, parentId) => {
			for (let index = 0; index < items.length; index++) {
				const item = items[index];
				if (!item) continue;
				if (item.id === id) return {
					sectionId: section.id,
					parentId,
					index
				};
				const deeper = item.children ? walk(item.children, item.id) : null;
				if (deeper) return deeper;
			}
			return null;
		};
		const hit = walk(section.items, null);
		if (hit) return hit;
	}
	return null;
}
/** Depth of the deepest descendant below `item`, 0 for a leaf. */
function subtreeHeight(item) {
	return (item.children ?? []).reduce((h, c) => Math.max(h, 1 + subtreeHeight(c)), 0);
}
/** True when `move` is allowed by the rules in the file header. */
function canDropAt(sections, move, rules = {}) {
	if (move.ids.length === 0 || move.ids.includes(move.target)) return false;
	const movingSections = move.ids.every((id) => isSectionId(sections, id));
	const movingItems = move.ids.every((id) => !isSectionId(sections, id));
	if (!movingSections && !movingItems) return false;
	const targetIsSection = isSectionId(sections, move.target);
	if (movingSections) return targetIsSection && move.position !== "inside";
	const items = move.ids.map((id) => findItem(sections, id));
	if (items.some((i) => i === null)) return false;
	for (const id of move.ids) {
		const from = locate(sections, id);
		if ((from ? sections.find((s) => s.id === from.sectionId) : void 0)?.sortable === false) return false;
	}
	const dest = destinationOf(sections, move);
	if (!dest) return false;
	const section = sections.find((s) => s.id === dest.sectionId);
	if (!section || section.sortable === false || section.sort !== void 0 && section.sort !== "custom") return false;
	if (dest.parentId !== null) {
		if (section.nestable === false) return false;
		const chain = [...ancestorIds(sections, dest.parentId), dest.parentId];
		if (move.ids.some((id) => chain.includes(id))) return false;
	}
	const parent = dest.parentId === null ? null : findItem(sections, dest.parentId);
	const depth = dest.parentId === null ? 1 : ancestorIds(sections, dest.parentId).length + 2;
	const { maxDepth, canDrop } = rules;
	if (maxDepth !== void 0 && items.some((i) => i !== null && depth + subtreeHeight(i) > maxDepth)) return false;
	return canDrop === void 0 || items.every((i) => i !== null && canDrop(i, parent, section));
}
/** Where `move` would land (before the moved items are removed), or null when the target is unknown or the move makes no sense. */
function destinationOf(sections, move) {
	if (isSectionId(sections, move.target)) return move.position === "inside" ? {
		sectionId: move.target,
		parentId: null,
		index: 0
	} : null;
	const at = locate(sections, move.target);
	if (!at) return null;
	if (move.position === "inside") {
		const target = findItem(sections, move.target);
		return {
			sectionId: at.sectionId,
			parentId: move.target,
			index: target?.children?.length ?? 0
		};
	}
	return {
		sectionId: at.sectionId,
		parentId: at.parentId,
		index: move.position === "before" ? at.index : at.index + 1
	};
}
/** The nav without the items `ids` (and their subtrees), and the removed items in nav order. */
function removeItems(sections, ids) {
	const removed = [];
	const strip = (items) => items.flatMap((item) => {
		if (ids.has(item.id)) {
			removed.push(item);
			return [];
		}
		return item.children ? [{
			...item,
			children: strip(item.children)
		}] : [item];
	});
	return {
		sections: sections.map((s) => ({
			...s,
			items: strip(s.items)
		})),
		removed
	};
}
/** `items` inserted into `list` at `index` (clamped). */
function insertAt(list, index, items) {
	const i = Math.max(0, Math.min(index, list.length));
	return [
		...list.slice(0, i),
		...items,
		...list.slice(i)
	];
}
/**
* The nav after `move`, or the same array when the move is refused by
* `canDropAt` or changes nothing. Moved items keep their subtrees; several ids
* move together in nav order, landing as one block.
*/
function moveNavItems(sections, move, rules = {}) {
	if (!canDropAt(sections, move, rules)) return sections;
	if (move.ids.every((id) => isSectionId(sections, id))) {
		const moving = sections.filter((s) => move.ids.includes(s.id));
		const rest = sections.filter((s) => !move.ids.includes(s.id));
		const at = rest.findIndex((s) => s.id === move.target);
		const next = insertAt(rest, move.position === "before" ? at : at + 1, moving);
		return next.every((s, i) => s === sections[i]) ? sections : next;
	}
	const { sections: stripped, removed } = removeItems(sections, new Set(move.ids));
	const dest = destinationOf(stripped, move);
	if (!dest) return sections;
	const place = (items, parentId) => {
		if (parentId === dest.parentId) return insertAt(items, dest.index, removed);
		return items.map((item) => item.children || item.id === dest.parentId ? {
			...item,
			children: place(item.children ?? [], item.id)
		} : item);
	};
	const next = stripped.map((s) => s.id === dest.sectionId ? {
		...s,
		items: place(s.items, null)
	} : s);
	return sameShape(sections, next) ? sections : next;
}
/** True when two navs have the same ids in the same places (a drop back into its own slot). */
function sameShape(a, b) {
	const key = (sections) => {
		const items = (list) => list.map((i) => `${i.id}(${items(i.children ?? [])})`).join(",");
		return sections.map((s) => `${s.id}[${items(s.items)}]`).join(";");
	};
	return key(a) === key(b);
}
/** "Move up" / "Move down" for the keyboard and the menu (S98): the move that swaps `id` with its previous or next sibling, or null at the end. */
function siblingMove(sections, id, direction) {
	const sectionIndex = sections.findIndex((s) => s.id === id);
	if (sectionIndex >= 0) {
		const other = sections[direction === "up" ? sectionIndex - 1 : sectionIndex + 1];
		return other ? {
			ids: [id],
			target: other.id,
			position: direction === "up" ? "before" : "after"
		} : null;
	}
	const at = locate(sections, id);
	if (!at) return null;
	const section = sections.find((s) => s.id === at.sectionId);
	const other = (at.parentId === null ? section?.items : findItem(sections, at.parentId)?.children)?.[direction === "up" ? at.index - 1 : at.index + 1];
	return other ? {
		ids: [id],
		target: other.id,
		position: direction === "up" ? "before" : "after"
	} : null;
}
/**
* `moves` replayed onto `sections` in order (S118): a host that stores the
* user's moves as ops (local storage, its server) rebuilds the order on top of
* the latest nav from its source. A move the rules refuse now (its item was
* deleted, its target moved) is skipped rather than failing the rest.
*/
function applyMoves(sections, moves, rules = {}) {
	return moves.reduce((nav, move) => moveNavItems(nav, move, rules), sections);
}
//#endregion
export { applyMoves, canDropAt, destinationOf, locate, moveNavItems, siblingMove };
