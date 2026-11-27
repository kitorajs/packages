//#region src/tree/model.ts
/**
* The rows of `nodes` in display order (pre-order). With `isExpanded`, a node
* it answers false for hides its descendants; without it every node is shown.
*/
function flattenTree(nodes, isExpanded) {
	const out = [];
	const walk = (list, parentId, depth) => {
		list.forEach((node, index) => {
			const expanded = node.children.length === 0 || (isExpanded?.(node.id) ?? true);
			out.push({
				id: node.id,
				data: node.data,
				parentId,
				depth,
				index,
				childCount: node.children.length,
				expanded,
				node
			});
			if (expanded) walk(node.children, node.id, depth + 1);
		});
	};
	walk(nodes, null, 0);
	return out;
}
/**
* The nested tree of `rows` (the inverse of `flattenTree` with every node
* expanded; also what a server's `parent_id` rows build into). Children keep
* their order in `rows`; a row whose parent is missing becomes a root, so a
* partial page of rows never loses a node.
*/
function buildTree(rows) {
	const known = new Set(rows.map((r) => r.id));
	const childrenOf = /* @__PURE__ */ new Map();
	for (const row of rows) {
		const parent = row.parentId !== null && known.has(row.parentId) && row.parentId !== row.id ? row.parentId : null;
		const list = childrenOf.get(parent) ?? [];
		list.push(row);
		childrenOf.set(parent, list);
	}
	const seen = /* @__PURE__ */ new Set();
	const build = (parent) => (childrenOf.get(parent) ?? []).flatMap((row) => {
		if (seen.has(row.id)) return [];
		seen.add(row.id);
		return [{
			id: row.id,
			data: row.data,
			children: build(row.id)
		}];
	});
	return build(null);
}
/** The node `id`, or undefined. */
function findNode(nodes, id) {
	for (const node of nodes) {
		if (node.id === id) return node;
		const inner = findNode(node.children, id);
		if (inner) return inner;
	}
}
/** Every id below `node` (not `node` itself), in pre-order. */
function descendantIds(node) {
	return node.children.flatMap((child) => [child.id, ...descendantIds(child)]);
}
/** True when `id` sits strictly below `ancestor` in `nodes`. */
function isDescendant(nodes, ancestor, id) {
	const node = findNode(nodes, ancestor);
	return node ? descendantIds(node).includes(id) : false;
}
/**
* `ids` without the ones whose ancestor is also in `ids`, in pre-order: moving
* a folder moves its contents, so a selected child of a selected folder is not
* moved a second time (D96 on a tree).
*/
function topmostIds(nodes, ids) {
	const wanted = new Set(ids);
	const out = [];
	const walk = (list) => {
		for (const node of list) if (wanted.has(node.id)) out.push(node.id);
		else walk(node.children);
	};
	walk(nodes);
	return out;
}
//#endregion
export { buildTree, descendantIds, findNode, flattenTree, isDescendant, topmostIds };
