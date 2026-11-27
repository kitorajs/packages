//#region src/core/tree-nodes.ts
/** The items as dnd tree nodes: each item becomes `data`, its `children` (none = []) become nodes. */
function toTreeNodes(items) {
	return items.map((item) => ({
		id: item.id,
		data: item,
		children: toTreeNodes(item.children ?? [])
	}));
}
/**
* The dnd tree nodes back as items: each node's `data` with `children` set to its nodes (an item
* that had no `children` and still has none keeps it undefined, so a leaf stays a leaf). An item
* whose children did not change is the same object.
*/
function fromTreeNodes(nodes) {
	return nodes.map((node) => {
		const children = fromTreeNodes(node.children);
		const before = node.data.children;
		if (before === void 0 && children.length === 0) return node.data;
		if (before !== void 0 && before.length === children.length && before.every((child, i) => child === children[i])) return node.data;
		return {
			...node.data,
			children
		};
	});
}
//#endregion
export { fromTreeNodes, toTreeNodes };
