//#region src/core/outline.ts
/** Every group at or below node `id`, in tree order. */
function groupsUnder(layout, id) {
	const out = [];
	const walk = (at) => {
		const node = layout.nodes[at];
		if (node?.kind === "group") out.push(node);
		else if (node?.kind === "split") node.children.forEach(walk);
	};
	walk(id);
	return out;
}
/** Every group reachable from the main root, in tree order (left to right, top to bottom). Floats are not included. */
function groupsInOrder(layout) {
	return layout.root === null ? [] : groupsUnder(layout, layout.root);
}
/** The main area's groups, then each float's (DK55), in float order: what group numbers (Mod+1…9) count. */
function allGroups(layout) {
	return [...groupsInOrder(layout), ...Object.values(layout.floats ?? {}).flatMap((f) => groupsUnder(layout, f.root))];
}
const round = (n) => String(Math.round(n * 100) / 100);
/** The layout as one line of text; `(empty)` for an empty dock. */
function layoutOutline(layout) {
	const text = (id) => {
		const node = layout.nodes[id];
		if (!node) return `?${id}`;
		const mark = node.collapsed ? "!" : "";
		if (node.kind === "group") return `${mark}${node.id}(${node.panels.map((p) => p === node.active ? `${p}*` : p).join(",")})`;
		const parts = node.children.map((c, i) => `${round(node.sizes[i] ?? 0)} ${text(c)}`);
		return `${mark}${node.orientation === "horizontal" ? "H" : "V"}[${parts.join(" | ")}]`;
	};
	return (layout.root === null ? "(empty)" : text(layout.root)) + Object.entries(layout.floats ?? {}).map(([id, f]) => ` + ${id}${f.popout ? ` (${f.popout})` : ""}: ${text(f.root)}`).join("");
}
//#endregion
export { allGroups, groupsInOrder, groupsUnder, layoutOutline };
