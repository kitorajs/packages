import { estimateMeasurer } from "./text.js";
//#region src/core/mindmap.ts
/** The node with this id, or null when the map has none. */
function findMindNode(root, id) {
	if (root.id === id) return root;
	for (const c of root.children) {
		const hit = findMindNode(c, id);
		if (hit) return hit;
	}
	return null;
}
/** The chain of ids from the root to `id` (inclusive), or [] when absent. */
function mindPath(root, id) {
	if (root.id === id) return [id];
	for (const c of root.children) {
		const rest = mindPath(c, id);
		if (rest.length > 0) return [root.id, ...rest];
	}
	return [];
}
/** The id of the parent of `id`, or null for the root or an absent id. */
const mindParentId = (root, id) => mindPath(root, id).at(-2) ?? null;
/** Apply `fn` to the node `id`; untouched branches keep their identity. */
function updateMindNode(root, id, fn) {
	if (root.id === id) return fn(root);
	let changed = false;
	const children = root.children.map((c) => {
		const next = updateMindNode(c, id, fn);
		if (next !== c) changed = true;
		return next;
	});
	return changed ? {
		...root,
		children
	} : root;
}
/** Add `child` as the last child of `parentId` and expand the parent. */
const addMindChild = (root, parentId, child) => updateMindNode(root, parentId, (n) => ({
	...n,
	collapsed: false,
	children: [...n.children, child]
}));
/** Add `sibling` right after `id`. Adding a sibling to the root adds a child instead. */
function addMindSibling(root, id, sibling) {
	const parentId = mindParentId(root, id);
	if (!parentId) return addMindChild(root, id, sibling);
	return updateMindNode(root, parentId, (p) => {
		const i = p.children.findIndex((c) => c.id === id);
		return {
			...p,
			children: [
				...p.children.slice(0, i + 1),
				sibling,
				...p.children.slice(i + 1)
			]
		};
	});
}
/** Remove `id` and its subtree. The root cannot be removed. */
function removeMindNode(root, id) {
	const parentId = mindParentId(root, id);
	if (!parentId) return root;
	return updateMindNode(root, parentId, (p) => ({
		...p,
		children: p.children.filter((c) => c.id !== id)
	}));
}
/** Fold or unfold the branch `id`; a leaf is left as it is. */
const toggleMindNode = (root, id) => updateMindNode(root, id, (n) => n.children.length > 0 ? {
	...n,
	collapsed: !n.collapsed
} : n);
/** Set the text of node `id`. */
const renameMindNode = (root, id, text) => updateMindNode(root, id, (n) => ({
	...n,
	text
}));
/** The node to focus after `id` is removed: next sibling, else previous, else the parent. */
function focusAfterRemove(root, id) {
	const parentId = mindParentId(root, id);
	const parent = parentId ? findMindNode(root, parentId) : null;
	if (!parent) return null;
	const i = parent.children.findIndex((c) => c.id === id);
	return parent.children[i + 1]?.id ?? parent.children[i - 1]?.id ?? parent.id;
}
/** Count of every node under `n` (collapsed or not), for the "+3" badge on a folded branch. */
const descendantCount = (n) => n.children.reduce((sum, c) => sum + 1 + descendantCount(c), 0);
/** Extra width per measured text pixel (weight and border allowance). */
const TEXT_SLACK = 1.08;
/** Topic sizes used when none are given. */
const DEFAULT_MIND_SIZING = {
	fontSize: 13,
	rootFontSize: 15,
	padX: 10,
	height: 30,
	rootHeight: 40,
	maxWidth: 240
};
/** The tree accessor the layout needs, sizing topics by their text. */
function mindAccess(root, sizing = DEFAULT_MIND_SIZING, measurer = estimateMeasurer) {
	return {
		id: (n) => n.id,
		children: (n) => n.collapsed ? [] : n.children,
		size(n) {
			const isRoot = n === root;
			const fontSize = isRoot ? sizing.rootFontSize : sizing.fontSize;
			const text = measurer.measure(n.text || " ", fontSize);
			const badge = n.children.length > 0 && !isRoot ? 24 : 0;
			return {
				w: Math.min(sizing.maxWidth, Math.max(48, Math.ceil(text * TEXT_SLACK + sizing.padX * 2 + badge))),
				h: isRoot ? sizing.rootHeight : sizing.height
			};
		}
	};
}
/** Branch colours the mind map cycles through for the root's children. */
const MIND_PALETTE = [
	"#6366f1",
	"#0ea5e9",
	"#10b981",
	"#f59e0b",
	"#ef4444",
	"#ec4899",
	"#8b5cf6",
	"#14b8a6"
];
/**
* The colour each node draws with: the root's children take the palette in turn unless they set
* their own, and every descendant inherits its branch colour unless it sets one.
*/
function branchColors(root, palette = MIND_PALETTE, rootColor = "#64748b") {
	const out = /* @__PURE__ */ new Map([[root.id, root.color ?? rootColor]]);
	const walk = (n, color) => {
		const c = n.color ?? color;
		out.set(n.id, c);
		for (const k of n.children) walk(k, c);
	};
	root.children.forEach((k, i) => walk(k, palette[i % palette.length] ?? rootColor));
	return out;
}
//#endregion
export { DEFAULT_MIND_SIZING, MIND_PALETTE, addMindChild, addMindSibling, branchColors, descendantCount, findMindNode, focusAfterRemove, mindAccess, mindParentId, mindPath, removeMindNode, renameMindNode, toggleMindNode, updateMindNode };
