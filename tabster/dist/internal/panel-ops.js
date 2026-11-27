import { toJsonObject } from "./json.js";
import { DOCKVIEW_MIGRATOR } from "../migrate-dockview.js";
import { emptyLayout, groupOf, reduce, restore } from "@kitora/dock";
//#region src/internal/panel-ops.ts
/**
* Tabster internal — spec handling on the dock: positions → drop targets,
* specs → actions, the boot layout. Pure functions over the dock's layout
* model (the React registry is `registry.tsx`). Not part of the public
* surface; imported by `tabster.tsx` and `build-api.ts`.
*/
/** Migrators every Tabster dock restores through: layouts saved under the earlier engine (schema 0) → the dock's schema. */
const DOCK_MIGRATORS = [DOCKVIEW_MIGRATOR];
/** Tabster's render strategies → the dock's lifecycles. */
const LIFECYCLE_OF = {
	always: "eager",
	onlyWhenVisible: "unmount-when-hidden"
};
/** Tabster's default render strategy (the move onto the dock kept Tabster's public defaults). */
const DEFAULT_RENDERER = "onlyWhenVisible";
/** A spec direction → the side a new group opens on. */
const SIDE_OF = {
	left: "left",
	right: "right",
	above: "top",
	below: "bottom"
};
/** The panel the user is on: the active tab of the active group, else of the first group that has one. */
function activePanelOf(layout) {
	const active = layout.activeGroup ? layout.nodes[layout.activeGroup] : void 0;
	if (active?.kind === "group" && active.active) return active.active;
	return null;
}
/** Where a spec's `position` lands in `layout`; undefined means the dock's default (the active group). */
function targetOf(layout, position) {
	if (!position) return void 0;
	const direction = position.direction ?? "within";
	let node = null;
	if ("referencePanel" in position) node = groupOf(layout, position.referencePanel)?.id ?? null;
	else if ("referenceGroup" in position) node = layout.nodes[position.referenceGroup] ? position.referenceGroup : null;
	else return direction === "within" ? void 0 : {
		type: "root",
		side: SIDE_OF[direction]
	};
	if (node === null) return void 0;
	if (direction === "within") {
		const index = "index" in position ? position.index : void 0;
		return layout.nodes[node]?.kind === "group" ? {
			type: "group",
			group: node,
			...index !== void 0 ? { index } : {}
		} : void 0;
	}
	return {
		type: "split",
		node,
		side: SIDE_OF[direction]
	};
}
/** A spec → the dock's panel init (params narrowed to JSON, renderer → lifecycle). */
function initOf(spec) {
	const params = toJsonObject(spec.params);
	return {
		id: spec.id,
		component: spec.component,
		title: spec.title,
		...params ? { params } : {},
		...spec.renderer ? { lifecycle: LIFECYCLE_OF[spec.renderer] } : {}
	};
}
/**
* The actions that add `spec` to `layout`: add the panel at its position,
* then float it when the spec asks. Idempotent — a spec whose id is already
* open yields nothing, which protects against React StrictMode double
* effects and callers who wire the same panel twice.
*/
function addActions(layout, spec) {
	if (spec.id in layout.panels) return [];
	const add = {
		type: "add-panel",
		panel: initOf(spec),
		to: targetOf(layout, spec.position)
	};
	return spec.floating ? [add, {
		type: "float",
		panel: spec.id
	}] : [add];
}
/** `layout` with every spec added in order (later specs position against earlier ones). */
function layoutFromSpecs(specs, start = emptyLayout()) {
	let layout = start;
	for (const spec of specs ?? []) for (const action of addActions(layout, spec)) layout = reduce(layout, action);
	return layout;
}
/**
* The layout a Tabster mounts with: `initialLayout` when it restores (a
* layout saved under the earlier engine is converted), else the layout
* `initialPanels` build.
*/
function bootLayout(initialLayout, initialPanels, components) {
	if (initialLayout) {
		const result = restore(initialLayout, {
			components,
			migrators: DOCK_MIGRATORS
		});
		if (result.outcome !== "rejected") return result.layout;
		console.warn("[Tabster] initialLayout rejected, falling back to initialPanels", result.messages);
	}
	return layoutFromSpecs(initialPanels);
}
//#endregion
export { DEFAULT_RENDERER, DOCK_MIGRATORS, LIFECYCLE_OF, activePanelOf, addActions, bootLayout, initOf, layoutFromSpecs, targetOf };
