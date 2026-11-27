//#region src/core/model.ts
/** Marks a node as a section rather than an item. */
const SECTION_KIND = "section";
/** Builds a section node. */
function section(id, label, items) {
	return {
		kind: SECTION_KIND,
		id,
		label,
		items
	};
}
/** True when `node` is a section. */
function isSection(node) {
	return typeof node === "object" && node !== null && "kind" in node && node.kind === "section" && "items" in node;
}
/** True when an item can be opened: it has children, loaded or not. */
function isBranch(item) {
	return item.children !== void 0 && item.children.length > 0 || item.hasChildren === true;
}
/**
* The visible rows in document order: section headers, then items, with the
* children of expanded branches right after their parent. This is what a
* listbox, menu or tree draws, and what a virtual window slices.
*/
function flatten(nodes, options = {}) {
	const expanded = options.expanded ?? /* @__PURE__ */ new Set();
	const rows = [];
	let index = 0;
	const walk = (items, level, parentId, sectionId) => {
		items.forEach((item, i) => {
			const branch = isBranch(item);
			const open = branch && expanded.has(item.id);
			rows.push({
				kind: "item",
				key: item.id,
				item,
				level,
				parentId,
				sectionId,
				branch,
				expanded: open,
				posinset: i + 1,
				setsize: items.length,
				index: index++
			});
			if (open && item.children) walk(item.children, level + 1, item.id, sectionId);
		});
	};
	let loose = [];
	const flush = () => {
		if (loose.length > 0) walk(loose, 1, null, null);
		loose = [];
	};
	for (const node of nodes) if (isSection(node)) {
		flush();
		rows.push({
			kind: "header",
			key: `section:${node.id}`,
			section: node,
			first: rows.length === 0
		});
		walk(node.items, 1, null, node.id);
	} else loose.push(node);
	flush();
	return rows;
}
/** Only the item rows (the roving order). */
function itemRows(rows) {
	return rows.filter((row) => row.kind === "item");
}
/** Every item in the collection, depth first, sections opened. */
function allItems(nodes) {
	const out = [];
	const walk = (items) => {
		for (const item of items) {
			out.push(item);
			if (item.children) walk(item.children);
		}
	};
	for (const node of nodes) walk(isSection(node) ? node.items : [node]);
	return out;
}
/** The item with `id`, anywhere in the collection, or null. */
function findItem(nodes, id) {
	return allItems(nodes).find((item) => item.id === id) ?? null;
}
/** The chain of items from a root down to `id` (inclusive); empty when `id` is not there. */
function pathTo(nodes, id) {
	const walk = (items, trail) => {
		for (const item of items) {
			const here = [...trail, item];
			if (item.id === id) return here;
			if (item.children) {
				const found = walk(item.children, here);
				if (found) return found;
			}
		}
		return null;
	};
	for (const node of nodes) {
		const found = walk(isSection(node) ? node.items : [node], []);
		if (found) return found;
	}
	return [];
}
/**
* Groups flat rows into blocks for `role="group"` wrappers: each header starts
* a block holding the items under it. With `grouped: false` (a virtual window,
* where rows stay flat) the items after a header become loose blocks instead.
*/
function groupRows(rows, grouped = true) {
	const blocks = [];
	for (const row of rows) if (row.kind === "header") blocks.push({
		key: row.key,
		section: row.section,
		first: row.first,
		rows: []
	});
	else {
		const last = blocks[blocks.length - 1];
		if (last && (grouped || last.section === null)) last.rows.push(row);
		else blocks.push({
			key: `loose:${row.key}`,
			section: null,
			first: blocks.length === 0,
			rows: [row]
		});
	}
	return blocks;
}
//#endregion
export { SECTION_KIND, allItems, findItem, flatten, groupRows, isBranch, isSection, itemRows, pathTo, section };
