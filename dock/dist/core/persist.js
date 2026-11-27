import { LIFECYCLES, MAXIMIZE_MODES, ORIENTATIONS, PANEL_KINDS, PRIORITIES, SIDES, TAB_POSITIONS, VIEW_MODES } from "./vocabulary.js";
import { emptyLayout, normalize } from "./reduce.js";
import { checkInvariants } from "./invariants.js";
//#region src/core/persist.ts
/** The layout as JSON-safe data with the current schema version. */
function serialize(layout) {
	return {
		...layout,
		version: layout.version || 1
	};
}
const isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const isString = (v) => typeof v === "string";
const isStringArray = (v) => Array.isArray(v) && v.every(isString);
const isNumberArray = (v) => Array.isArray(v) && v.every((x) => typeof x === "number" && Number.isFinite(x));
const oneOf = (set, v) => set.find((x) => x === v);
const optNumber = (v) => typeof v === "number" && Number.isFinite(v) ? v : void 0;
const optBool = (v) => typeof v === "boolean" ? v : void 0;
/** Thrown inside `parse*` only; `restore` turns it into a `rejected` result. */
var ParseError = class extends Error {};
function parseJson(v, path) {
	if (v === null || typeof v === "string" || typeof v === "boolean") return v;
	if (typeof v === "number" && Number.isFinite(v)) return v;
	if (Array.isArray(v)) return v.map((x, i) => parseJson(x, `${path}[${i}]`));
	if (isRecord(v)) return parseJsonObject(v, path);
	throw new ParseError(`${path}: not JSON`);
}
function parseJsonObject(v, path) {
	const out = {};
	for (const [k, x] of Object.entries(v)) out[k] = parseJson(x, `${path}.${k}`);
	return out;
}
function parsePane(v) {
	if (!isRecord(v)) return void 0;
	const pane = {
		...optNumber(v.minPx) !== void 0 ? { minPx: optNumber(v.minPx) } : {},
		...optNumber(v.maxPx) !== void 0 ? { maxPx: optNumber(v.maxPx) } : {},
		...oneOf(PRIORITIES, v.priority) ? { priority: oneOf(PRIORITIES, v.priority) } : {},
		...optBool(v.collapsible) !== void 0 ? { collapsible: optBool(v.collapsible) } : {},
		...optNumber(v.collapsedPx) !== void 0 ? { collapsedPx: optNumber(v.collapsedPx) } : {}
	};
	return Object.keys(pane).length > 0 ? pane : void 0;
}
function parseNode(id, v) {
	if (!isRecord(v)) throw new ParseError(`nodes.${id}: not an object`);
	const pane = parsePane(v.pane);
	const slot = {
		id,
		...pane ? { pane } : {},
		...v.collapsed === true ? { collapsed: true } : {}
	};
	if (v.kind === "split") {
		const orientation = oneOf(ORIENTATIONS, v.orientation);
		if (!orientation) throw new ParseError(`nodes.${id}: bad orientation`);
		if (!isStringArray(v.children) || !isNumberArray(v.sizes)) throw new ParseError(`nodes.${id}: children or sizes malformed`);
		const basisPx = optNumber(v.basisPx);
		return {
			...slot,
			kind: "split",
			orientation,
			children: v.children,
			sizes: v.sizes,
			...basisPx !== void 0 ? { basisPx } : {}
		};
	}
	if (v.kind === "group") {
		if (!isStringArray(v.panels)) throw new ParseError(`nodes.${id}: panels malformed`);
		const active = isString(v.active) ? v.active : null;
		const tabPosition = oneOf(TAB_POSITIONS, v.tabPosition);
		return {
			...slot,
			kind: "group",
			panels: v.panels,
			active,
			...v.locked === true ? { locked: true } : {},
			...v.keepWhenEmpty === true ? { keepWhenEmpty: true } : {},
			...tabPosition ? { tabPosition } : {}
		};
	}
	throw new ParseError(`nodes.${id}: unknown kind ${String(v.kind)}`);
}
function parsePanel(id, v) {
	if (!isRecord(v) || !isString(v.component)) throw new ParseError(`panels.${id}: needs a component`);
	const kind = oneOf(PANEL_KINDS, v.kind);
	const lifecycle = oneOf(LIFECYCLES, v.lifecycle);
	const viewMode = oneOf(VIEW_MODES, v.viewMode);
	return {
		id,
		component: v.component,
		title: isString(v.title) ? v.title : id,
		...isRecord(v.params) ? { params: parseJsonObject(v.params, `panels.${id}.params`) } : {},
		...kind ? { kind } : {},
		...lifecycle ? { lifecycle } : {},
		...v.closable === false ? { closable: false } : {},
		...v.draggable === false ? { draggable: false } : {},
		...viewMode && viewMode !== "docked" ? { viewMode } : {}
	};
}
function parseBorders(v) {
	if (!isRecord(v)) return void 0;
	const out = {};
	for (const side of SIDES) {
		const b = v[side];
		if (b === void 0) continue;
		if (!isRecord(b) || !isStringArray(b.panels)) throw new ParseError(`borders.${side}: panels malformed`);
		const open = isString(b.open) ? b.open : null;
		const last = isString(b.last) ? b.last : void 0;
		out[side] = {
			panels: b.panels,
			open,
			sizePx: Math.max(0, optNumber(b.sizePx) ?? 0),
			...last !== void 0 ? { last } : {}
		};
	}
	return Object.keys(out).length > 0 ? out : void 0;
}
/**
* Floats (DK64). A saved popout comes back as an in-page float: its browser
* window died with the page that opened it (popouts that outlive a reload are
* deferred, DK66), and the opener normally docks them back on `pagehide` anyway (DK140).
*/
function parseFloats(v, nodes) {
	if (!isRecord(v)) return void 0;
	const out = {};
	for (const [id, f] of Object.entries(v)) {
		if (!isRecord(f) || !isString(f.root) || !(f.root in nodes) || !isRecord(f.bounds)) throw new ParseError(`floats.${id}: root or bounds malformed`);
		const [left, top, width, height] = [
			f.bounds.left,
			f.bounds.top,
			f.bounds.width,
			f.bounds.height
		].map(optNumber);
		if (left === void 0 || top === void 0 || width === void 0 || height === void 0) throw new ParseError(`floats.${id}: bounds malformed`);
		out[id] = {
			root: f.root,
			bounds: {
				left,
				top,
				width,
				height
			},
			...isString(f.home) && f.home in nodes ? { home: f.home } : {}
		};
	}
	return Object.keys(out).length > 0 ? out : void 0;
}
function parseLayout(v) {
	if (!isRecord(v)) throw new ParseError("not an object");
	if (!isRecord(v.nodes) || !isRecord(v.panels)) throw new ParseError("nodes or panels missing");
	const nodes = {};
	for (const [id, n] of Object.entries(v.nodes)) nodes[id] = parseNode(id, n);
	const panels = {};
	for (const [id, p] of Object.entries(v.panels)) panels[id] = parsePanel(id, p);
	const root = isString(v.root) ? v.root : null;
	if (root !== null && !(root in nodes)) throw new ParseError(`root ${root} is not a node`);
	const borders = parseBorders(v.borders);
	const floats = parseFloats(v.floats, nodes);
	const maximized = isString(v.maximized) && v.maximized in nodes ? v.maximized : null;
	const maximizeMode = oneOf(MAXIMIZE_MODES, v.maximizeMode);
	return {
		version: 1,
		root,
		nodes,
		panels,
		activeGroup: isString(v.activeGroup) ? v.activeGroup : null,
		...maximized !== null ? {
			maximized,
			...maximizeMode === "zen" ? { maximizeMode } : {}
		} : {},
		...borders ? { borders } : {},
		...v.locked === true ? { locked: true } : {},
		...floats ? { floats } : {}
	};
}
/** Runs the migrator chain from `version` up to the current schema; null when a step is missing. */
function migrate(json, version, migrators) {
	let current = json;
	let at = version;
	while (at < 1) {
		const step = migrators.find((m) => m.from === at && m.to > at);
		if (!step) throw new ParseError(`no migrator from schema ${at}`);
		current = step.migrate(current);
		at = step.to;
	}
	return current;
}
/**
* Restores a layout from saved JSON (a string or a parsed value). Never throws
* (DK74): unusable input returns `rejected` with `options.fallback`.
*/
function restore(json, options = {}) {
	const fallback = options.fallback ?? emptyLayout();
	const reject = (message) => ({
		outcome: "rejected",
		layout: fallback,
		messages: [message],
		placeholders: []
	});
	try {
		const value = typeof json === "string" ? JSON.parse(json) : json;
		if (!isRecord(value)) return reject("not an object");
		const version = optNumber(value.version) ?? 0;
		if (version > 1) return reject(`schema ${version} is newer than this build (1)`);
		const migrated = version < 1;
		const layout = normalize(parseLayout(migrated ? migrate(value, version, options.migrators ?? []) : value));
		const problems = checkInvariants(layout);
		if (problems.length > 0) return reject(problems.join("; "));
		const known = options.components ? new Set(options.components) : null;
		const placeholders = known ? Object.values(layout.panels).flatMap((p) => known.has(p.component) ? [] : [p.id]) : [];
		return {
			outcome: migrated ? "migrated" : placeholders.length > 0 ? "ok-with-placeholders" : "ok",
			layout,
			messages: placeholders.map((id) => `${id}: component ${layout.panels[id]?.component ?? "?"} is not registered`),
			placeholders
		};
	} catch (error) {
		return reject(error instanceof Error ? error.message : String(error));
	}
}
//#endregion
export { restore, serialize };
