import { MoveOpError, isSelfDrop } from "../core/moves.js";
import { descendantIds, findNode, topmostIds } from "./model.js";
//#region src/tree/apply.ts
/** True when `op` would put a moved node inside its own subtree (a refused drop). A self-drop is not one: it changes nothing. */
function isDropIntoDescendant(nodes, op) {
	const target = op.to.target;
	if (target === null || op.operation !== "move") return false;
	return op.ids.some((id) => {
		const node = findNode(nodes, id);
		return node ? descendantIds(node).includes(target) : false;
	});
}
/** `nodes` without the subtrees whose root is in `ids`; branches without one keep their identity. */
function removeAll(nodes, ids) {
	let changed = false;
	const out = [];
	for (const node of nodes) {
		if (ids.has(node.id)) {
			changed = true;
			continue;
		}
		const children = removeAll(node.children, ids);
		if (children !== node.children) changed = true;
		out.push(children === node.children ? node : {
			...node,
			children
		});
	}
	return changed ? out : nodes;
}
/**
* `nodes` with `items` inserted next to (or inside) `target`; null when the
* target is not in this branch. Only the path down to the target is copied.
*/
function insertAt(nodes, target, position, items) {
	const at = nodes.findIndex((n) => n.id === target);
	if (at >= 0) {
		const next = [...nodes];
		const node = nodes[at];
		if (position === "inside" && node) next[at] = {
			...node,
			children: [...node.children, ...items]
		};
		else next.splice(position === "before" ? at : at + 1, 0, ...items);
		return next;
	}
	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i];
		if (!node) continue;
		const children = insertAt(node.children, target, position, items);
		if (children) {
			const next = [...nodes];
			next[i] = {
				...node,
				children
			};
			return next;
		}
	}
	return null;
}
/**
* The tree after `op`; pure, the branches the op does not touch keep their
* identity (a memoised row does not re-render), and a move that changes
* nothing returns `nodes` itself. Selected children of a
* selected folder move with it, once (`topmostIds`). A self-drop, or an op
* naming no node of the tree, returns `nodes` unchanged. A target that no
* longer exists means the end of the root list (D49). Throws `MoveOpError`
* for a move into a moved node's own subtree, and for `copy` / `link` without
* `options.duplicate`.
*/
function applyTreeMove(nodes, op, options) {
	if (op.operation === "move" && isSelfDrop(op)) return nodes;
	if (isDropIntoDescendant(nodes, op)) throw new MoveOpError(`applyTreeMove: "${op.to.target ?? ""}" is inside a moved node; a node cannot move into its own subtree`);
	const ids = topmostIds(nodes, op.ids);
	const picked = ids.flatMap((id) => {
		const node = findNode(nodes, id);
		return node ? [node] : [];
	});
	if (picked.length === 0) return nodes;
	let items = picked;
	if (op.operation !== "move") {
		const duplicate = options?.duplicate;
		if (!duplicate) throw new MoveOpError(`applyTreeMove: a "${op.operation}" drop needs options.duplicate to make the new subtree`);
		const operation = op.operation;
		items = picked.map((node) => duplicate(node, operation));
	}
	const rest = op.operation === "move" ? removeAll(nodes, new Set(ids)) : nodes;
	const target = op.to.target;
	const next = (target === null ? null : insertAt(rest, target, op.to.position, items)) ?? [...rest, ...items];
	return op.operation === "move" && sameShape(next, nodes) ? nodes : next;
}
/** True when both trees hold the same ids in the same places. */
function sameShape(a, b) {
	if (a.length !== b.length) return false;
	return a.every((node, i) => {
		const other = b[i];
		return other !== void 0 && node.id === other.id && (node.children === other.children || sameShape(node.children, other.children));
	});
}
//#endregion
export { applyTreeMove, isDropIntoDescendant };
