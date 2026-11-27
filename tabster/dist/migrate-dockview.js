import { isRecord, toJsonObject } from "./internal/json.js";
import { DOCK_SCHEMA_VERSION } from "@kitora/dock";
//#region src/migrate-dockview.ts
/**
* Layouts saved by the dockview-era Tabster → `@kitora/dock` schema 1
* (so a user's stored layouts survive the upgrade).
*
* Until it moved onto the dock, Tabster wrapped dockview, and every `TabsterSnapshot.layout`
* a user's adapter holds is dockview's `SerializedDockview`:
*
*   {
*     grid: { root: GridObject, width, height, orientation: 'HORIZONTAL' | 'VERTICAL' },
*     panels: { [id]: { id, contentComponent, title?, params?, renderer? } },
*     activeGroup?: string,
*     floatingGroups?: [{ data: GroupState, position: { top|bottom, left|right, width, height } }],
*     popoutGroups?: [{ data: GroupState, gridReferenceGroup?, position: Box | null }],
*   }
*   GridObject = { type: 'leaf', data: GroupState, size? } | { type: 'branch', data: GridObject[], size? }
*   GroupState = { id, views: string[], activeView?, locked?: boolean | 'no-drop-target' }
*
* (shape read from layouts the dockview gallery saved, kept as fixtures in
* `__tests__/fixtures/`). The grid's root branch runs along `orientation` and
* each nested branch along the other axis; leaf sizes are px. The dock stores
* the same tree as a map of nodes with fractions, so the conversion is:
* branch → split (sizes normalised to fractions), leaf → group (its dockview
* id kept, so names keyed by group id still match), floating group → float,
* popout group → in-page float whose home is its grid reference group (a
* popout's window died with the page that opened it, as the dock's own
* restore treats saved popouts), `renderer` → `lifecycle`. Panels no group
* shows are dropped; non-JSON params are dropped.
*
* `DOCKVIEW_MIGRATOR` plugs this into the dock's restore chain: dockview JSON
* carries no `version`, which the dock reads as schema 0, so a migrator from 0
* lifts it, and `restore` then validates the result like any saved layout.
*/
/** dockview's `renderer` → the dock's lifecycle: `always` mounts with the dock, `onlyWhenVisible` unmounts when hidden. */
const LIFECYCLE_OF_RENDERER = {
	always: "eager",
	onlyWhenVisible: "unmount-when-hidden"
};
/** Bounds for a float whose saved position is unusable (dockview's own default floating box). */
const FALLBACK_FLOAT = {
	left: 100,
	top: 100,
	width: 300,
	height: 300
};
/** True when `json` is a layout dockview saved (a `grid` with a `root`, and a `panels` map). */
function isDockviewLayout(json) {
	return isRecord(json) && isRecord(json.grid) && isRecord(json.grid.root) && isRecord(json.panels);
}
const str = (v) => typeof v === "string" ? v : void 0;
const num = (v) => typeof v === "number" && Number.isFinite(v) ? v : void 0;
/** dockview's orientation names → the dock's. */
const orientationOf = (v) => v === "VERTICAL" ? "vertical" : "horizontal";
const flip = (o) => o === "horizontal" ? "vertical" : "horizontal";
/** A dockview box (`top`/`left`, or `bottom`/`right` anchored) → dock-relative bounds. */
function boundsOf(v, dock) {
	if (!isRecord(v)) return FALLBACK_FLOAT;
	const width = num(v.width) ?? FALLBACK_FLOAT.width;
	const height = num(v.height) ?? FALLBACK_FLOAT.height;
	const left = num(v.left) ?? (num(v.right) !== void 0 ? dock.width - (num(v.right) ?? 0) - width : FALLBACK_FLOAT.left);
	const top = num(v.top) ?? (num(v.bottom) !== void 0 ? dock.height - (num(v.bottom) ?? 0) - height : FALLBACK_FLOAT.top);
	return {
		left: Math.max(0, left),
		top: Math.max(0, top),
		width,
		height
	};
}
/**
* Converts a dockview `SerializedDockview` into a dock layout (schema 1).
* Throws on input that is not dockview JSON; the dock's `restore` turns a
* throw inside a migrator into a `rejected` result, so a broken save never
* replaces the live layout.
*/
function migrateDockviewLayout(json) {
	if (!isRecord(json) || !isRecord(json.grid) || !isRecord(json.panels)) throw new Error("not a dockview layout");
	const savedPanels = json.panels;
	const grid = json.grid;
	const dock = {
		width: num(grid.width) ?? 0,
		height: num(grid.height) ?? 0
	};
	const nodes = {};
	const panels = {};
	let splits = 0;
	let groups = 0;
	const freshSplit = () => {
		let id = `split${++splits}`;
		while (id in nodes) id = `split${++splits}`;
		return id;
	};
	const panelFrom = (id) => {
		const p = savedPanels[id];
		if (!isRecord(p)) return null;
		const params = toJsonObject(p.params);
		const lifecycle = LIFECYCLE_OF_RENDERER[str(p.renderer) ?? ""];
		return {
			id,
			component: str(p.contentComponent) ?? id,
			title: str(p.title) ?? id,
			...params && Object.keys(params).length > 0 ? { params } : {},
			...lifecycle ? { lifecycle } : {}
		};
	};
	/** A dockview group state → a group node (null when it shows no known panel). */
	const groupFrom = (data) => {
		if (!isRecord(data) || !Array.isArray(data.views)) return null;
		const views = [];
		for (const v of data.views) {
			const id = str(v);
			if (id === void 0 || id in panels) continue;
			const panel = panelFrom(id);
			if (!panel) continue;
			panels[id] = panel;
			views.push(id);
		}
		if (views.length === 0) return null;
		let id = str(data.id) ?? `group${++groups}`;
		while (id in nodes) id = `group${++groups}`;
		const activeView = str(data.activeView);
		const group = {
			kind: "group",
			id,
			panels: views,
			active: activeView !== void 0 && views.includes(activeView) ? activeView : views[0] ?? null,
			...data.locked === true || data.locked === "no-drop-target" ? { locked: true } : {}
		};
		nodes[id] = group;
		return id;
	};
	/** A grid object along `orientation` → a node id (null when it holds nothing). */
	const walk = (obj, orientation) => {
		if (!isRecord(obj)) return null;
		if (obj.type === "leaf") return groupFrom(obj.data);
		if (obj.type !== "branch" || !Array.isArray(obj.data)) return null;
		const children = [];
		const px = [];
		for (const child of obj.data) {
			const id = walk(child, flip(orientation));
			if (id === null) continue;
			children.push(id);
			px.push(isRecord(child) ? num(child.size) : void 0);
		}
		if (children.length === 0) return null;
		if (children.length === 1) return children[0] ?? null;
		const known = px.filter((x) => x !== void 0 && x > 0);
		const fallback = known.length > 0 ? known.reduce((a, b) => a + b, 0) / known.length : 1;
		const sizes = px.map((x) => x !== void 0 && x > 0 ? x : fallback);
		const total = sizes.reduce((a, b) => a + b, 0);
		const id = freshSplit();
		nodes[id] = {
			kind: "split",
			id,
			orientation,
			children,
			sizes: sizes.map((x) => x / total)
		};
		return id;
	};
	const root = walk(grid.root, orientationOf(grid.orientation));
	const mainGroups = new Set(Object.keys(nodes).filter((id) => nodes[id]?.kind === "group"));
	const floats = {};
	let floatCount = 0;
	const addFloat = (data, position, home) => {
		const groupId = groupFrom(data);
		if (groupId === null) return;
		floats[`float${++floatCount}`] = {
			root: groupId,
			bounds: boundsOf(position, dock),
			...home !== void 0 && mainGroups.has(home) ? { home } : {}
		};
	};
	for (const f of Array.isArray(json.floatingGroups) ? json.floatingGroups : []) if (isRecord(f)) addFloat(f.data, f.position, void 0);
	for (const p of Array.isArray(json.popoutGroups) ? json.popoutGroups : []) if (isRecord(p)) addFloat(p.data, p.position, str(p.gridReferenceGroup));
	const activeGroup = str(json.activeGroup);
	const firstGroup = Object.values(nodes).find((n) => n.kind === "group")?.id ?? null;
	return {
		version: DOCK_SCHEMA_VERSION,
		root,
		nodes,
		panels,
		activeGroup: activeGroup !== void 0 && nodes[activeGroup]?.kind === "group" ? activeGroup : firstGroup,
		...Object.keys(floats).length > 0 ? { floats } : {}
	};
}
/**
* The dock migrator for dockview saves: schema 0 (no `version`) → 1. JSON at
* schema 0 that is not dockview's passes through unchanged for the dock's
* restore to validate.
*/
const DOCKVIEW_MIGRATOR = {
	from: 0,
	to: 1,
	migrate: (json) => isDockviewLayout(json) ? migrateDockviewLayout(json) : json
};
//#endregion
export { DOCKVIEW_MIGRATOR, isDockviewLayout, migrateDockviewLayout };
