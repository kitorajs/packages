//#region src/core/tree.ts
/** A tree checkbox's state (`aria-checked` true / false / mixed). */
const CHECK_STATES = [
	"checked",
	"unchecked",
	"mixed"
];
/** The enabled leaves under `item` (the item itself when it has no loaded children). */
function leafIds(item) {
	if (!item.children || item.children.length === 0) return item.disabled ? [] : [item.id];
	return item.children.flatMap((child) => leafIds(child));
}
/** Derived from the checked leaves: all checked, none, or some. */
function checkState(item, checked) {
	const leaves = leafIds(item);
	if (leaves.length === 0) return checked.has(item.id) ? "checked" : "unchecked";
	const on = leaves.filter((id) => checked.has(id)).length;
	return on === 0 ? "unchecked" : on === leaves.length ? "checked" : "mixed";
}
/** Toggling a checkbox: a fully checked item clears its leaves, anything else checks them all. */
function toggleChecked(item, checked) {
	const next = new Set(checked);
	const leaves = leafIds(item);
	if (checkState(item, checked) === "checked") for (const id of leaves) next.delete(id);
	else for (const id of leaves) next.add(id);
	return next;
}
/**
* The columns a cascader shows for an open path: the roots, then the children
* of each item on the path that has them.
*/
function cascadeColumns(roots, path) {
	const columns = [[...roots]];
	let level = roots;
	for (const id of path) {
		const item = level.find((i) => i.id === id);
		if (!item?.children || item.children.length === 0) break;
		columns.push([...item.children]);
		level = item.children;
	}
	return columns;
}
/** A copy of the tree with `children` set on the item `id` (async loading lands here). */
function withChildren(items, id, children) {
	return items.map((item) => item.id === id ? {
		...item,
		children,
		hasChildren: children.length > 0
	} : item.children ? {
		...item,
		children: withChildren(item.children, id, children)
	} : item);
}
/**
* `items` with every loaded branch's children grafted on. The one place a
* tree and its lazy loads become a single tree, so a picker's labels, paths
* and check states read exactly the nodes its tree view shows.
*/
function withLoaded(items, loaded) {
	let out = items;
	for (const [id, kids] of loaded) out = withChildren(out, id, kids);
	return out;
}
/**
* The checked leaf ids after a lazy branch's children arrive. Before the load
* the branch counted as its own leaf, so checking it stored the branch id;
* once it has children that id names nothing (`leafIds` no longer returns it)
* and would sit in the value as a stale pick while the branch reads
* unchecked. So a checked branch hands its check down: its id leaves the value
* and every enabled leaf under the new children joins it, after which the
* branch derives "checked" from them like any loaded branch. An unchecked
* branch, or a load that came back empty (the branch stays a leaf), returns
* `checked` itself so a caller can skip the update by identity.
*/
function inheritCheck(checked, branchId, children) {
	if (children.length === 0 || !checked.includes(branchId)) return checked;
	const next = new Set(checked);
	next.delete(branchId);
	for (const child of children) for (const id of leafIds(child)) next.add(id);
	return [...next];
}
//#endregion
export { CHECK_STATES, cascadeColumns, checkState, inheritCheck, leafIds, toggleChecked, withChildren, withLoaded };
