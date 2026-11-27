import { SIDES } from "./vocabulary.js";
//#region src/core/invariants.ts
/** Allowed drift when checking that sizes sum to 1. */
const SUM_TOLERANCE = 1e-6;
/** Every rule the layout breaks, as `path: problem` lines; empty when the layout is valid. */
function checkInvariants(layout) {
	const problems = [];
	const seen = /* @__PURE__ */ new Set();
	const panelHome = /* @__PURE__ */ new Map();
	const visit = (id, parentOrientation) => {
		const node = layout.nodes[id];
		if (!node) return void problems.push(`${id}: referenced but missing from nodes`);
		if (seen.has(id)) return void problems.push(`${id}: reachable twice (a shared child or a cycle)`);
		seen.add(id);
		if (node.id !== id) problems.push(`${id}: node.id is ${node.id}`);
		if (node.kind === "group") {
			if (node.panels.length === 0 && !node.keepWhenEmpty) problems.push(`${id}: empty group`);
			if (node.panels.length === 0 ? node.active !== null : node.active === null || !node.panels.includes(node.active)) problems.push(`${id}: active ${String(node.active)} is not one of its panels`);
			for (const p of node.panels) {
				if (panelHome.has(p)) problems.push(`${p}: in two groups (${panelHome.get(p)} and ${id})`);
				panelHome.set(p, id);
				if (!layout.panels[p]) problems.push(`${id}: holds unknown panel ${p}`);
			}
			return;
		}
		if (node.children.length < 2) problems.push(`${id}: split with ${node.children.length} child(ren)`);
		if (node.orientation === parentOrientation) problems.push(`${id}: same orientation as its parent split (not flattened)`);
		if (node.sizes.length !== node.children.length) problems.push(`${id}: ${node.sizes.length} sizes for ${node.children.length} children`);
		if (node.sizes.some((s) => !Number.isFinite(s) || s < 0)) problems.push(`${id}: a size is negative or not finite`);
		const total = node.sizes.reduce((a, b) => a + b, 0);
		if (Math.abs(total - 1) > SUM_TOLERANCE) problems.push(`${id}: sizes sum to ${total}`);
		for (const child of node.children) visit(child, node.orientation);
	};
	if (layout.root !== null) visit(layout.root, null);
	for (const [fid, f] of Object.entries(layout.floats ?? {})) {
		if (!layout.nodes[f.root]) problems.push(`${fid}: root ${f.root} is missing`);
		else visit(f.root, null);
		if (!(f.bounds.width > 0 && f.bounds.height > 0)) problems.push(`${fid}: bounds have no area`);
		if (f.home !== void 0 && !layout.nodes[f.home]) problems.push(`${fid}: home ${f.home} is not a node`);
	}
	for (const side of SIDES) {
		const border = layout.borders?.[side];
		if (!border) continue;
		for (const p of border.panels) {
			if (panelHome.has(p)) problems.push(`${p}: in two places (${panelHome.get(p)} and border ${side})`);
			panelHome.set(p, `border:${side}`);
			if (!layout.panels[p]) problems.push(`border ${side}: holds unknown panel ${p}`);
		}
		if (border.open !== null && !border.panels.includes(border.open)) problems.push(`border ${side}: open ${border.open} is not one of its panels`);
	}
	if (typeof layout.maximized === "string" && !layout.nodes[layout.maximized]) problems.push(`maximized ${layout.maximized} is not a node`);
	for (const id of Object.keys(layout.nodes)) if (!seen.has(id)) problems.push(`${id}: unreachable from the root`);
	for (const [id, panel] of Object.entries(layout.panels)) {
		if (panel.id !== id) problems.push(`${id}: panel.id is ${panel.id}`);
		if (!panelHome.has(id)) problems.push(`${id}: panel held by no group`);
	}
	if (layout.activeGroup !== null && layout.nodes[layout.activeGroup]?.kind !== "group") problems.push(`activeGroup ${layout.activeGroup} is not a group`);
	return problems;
}
//#endregion
export { checkInvariants };
