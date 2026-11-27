import { SIDES } from "./vocabulary.js";
import { normalizeFractions } from "./solver.js";
//#region src/core/reduce.ts
/** Default share a new neighbour takes of the node it splits (a half). */
const DEFAULT_SPLIT_SHARE = .5;
/** Default share a panel docked to a root edge takes of the whole dock. */
const DEFAULT_ROOT_SHARE = .25;
/** Size of a border's open view when the border is created by a drop, px (VS Code's side bar default is about this). */
const DEFAULT_BORDER_PX = 240;
/** Actions a locked layout refuses (DK80): everything that changes which panels exist or where they sit. */
const LOCKED_REFUSES = /* @__PURE__ */ new Set([
	"close-panel",
	"move-panel",
	"move-group",
	"split",
	"float",
	"popout",
	"dock"
]);
/** Where a new float opens when no bounds are given, dock-relative px; each further float cascades by `FLOAT_CASCADE_PX`. */
const DEFAULT_FLOAT_BOUNDS = {
	left: 48,
	top: 48,
	width: 380,
	height: 260
};
/** Offset between successive default-placed floats, px (a cascade, so a new float never hides the last one exactly). */
const FLOAT_CASCADE_PX = 28;
/** Smallest stored float size, px: a window never collapses to nothing through a bad bounds report. */
const FLOAT_MIN_PX = 80;
/** An empty layout: no nodes, no panels; the dock shows its watermark (DK27). */
function emptyLayout() {
	return {
		version: 1,
		root: null,
		nodes: {},
		panels: {},
		activeGroup: null
	};
}
const draftOf = (layout) => ({
	root: layout.root,
	nodes: { ...layout.nodes },
	panels: { ...layout.panels },
	activeGroup: layout.activeGroup,
	maximized: layout.maximized ?? null,
	maximizeMode: layout.maximizeMode ?? "group",
	borders: { ...layout.borders },
	locked: layout.locked ?? false,
	floats: { ...layout.floats }
});
/** The orientation a side splits along, and whether the new node goes first. */
function axisOf(side) {
	return {
		orientation: side === "left" || side === "right" ? "horizontal" : "vertical",
		before: side === "left" || side === "top"
	};
}
/** The first `${prefix}${n}` id not used by any node or float, n from 1: deterministic, so `reduce` stays pure. */
function freshId(d, prefix) {
	for (let n = 1;; n++) {
		const id = `${prefix}${n}`;
		if (!(id in d.nodes) && !(id in d.floats)) return id;
	}
}
/** The float whose tree holds node `id` (a group or split), or null when it sits in the main tree or nowhere. */
function floatOf(layout, id) {
	let top = id;
	for (let parent = parentOf(layout, top); parent; parent = parentOf(layout, top)) top = parent.id;
	for (const [fid, f] of Object.entries(layout.floats ?? {})) if (f.root === top) return fid;
	return null;
}
/** Points whatever holds root `old` (the main root or a float) at `next` instead. */
function replaceRoot(d, old, next) {
	if (d.root === old) {
		d.root = next;
		return;
	}
	for (const [fid, f] of Object.entries(d.floats)) {
		if (f.root !== old) continue;
		if (next === null) delete d.floats[fid];
		else d.floats[fid] = {
			...f,
			root: next
		};
	}
}
/** Rounded bounds with a minimum size, so a float is always reachable. */
const cleanBounds = (b) => ({
	left: Math.round(b.left),
	top: Math.round(b.top),
	width: Math.max(FLOAT_MIN_PX, Math.round(b.width)),
	height: Math.max(FLOAT_MIN_PX, Math.round(b.height))
});
/** Bounds for a new float with none given: the default, cascaded past the floats already open. */
function nextFloatBounds(d) {
	const n = Object.keys(d.floats).length;
	const { left, top, width, height } = DEFAULT_FLOAT_BOUNDS;
	return {
		left: left + n * FLOAT_CASCADE_PX,
		top: top + n * FLOAT_CASCADE_PX,
		width,
		height
	};
}
/** Opens a new float holding node `root`; returns its id. */
function openFloat(d, root, to, home) {
	const id = freshId(d, "float");
	d.floats[id] = {
		root,
		bounds: cleanBounds(to.bounds ?? nextFloatBounds(d)),
		...to.popout ? { popout: to.popout } : {},
		...home !== null ? { home } : {}
	};
	return id;
}
/** The split holding `id` as a child, or null for the root or an unknown id. */
function parentOf(layout, id) {
	for (const node of Object.values(layout.nodes)) if (node.kind === "split" && node.children.includes(id)) return node;
	return null;
}
/** The group holding panel `panel`, or null. */
function groupOf(layout, panel) {
	for (const node of Object.values(layout.nodes)) if (node.kind === "group" && node.panels.includes(panel)) return node;
	return null;
}
/** The side of the border holding panel `panel`, or null. */
function borderOf(layout, panel) {
	return SIDES.find((side) => layout.borders?.[side]?.panels.includes(panel)) ?? null;
}
/** True when `id` is `ancestor` or sits anywhere below it. */
function isWithin(d, id, ancestor) {
	if (id === ancestor) return true;
	const node = d.nodes[ancestor];
	return node?.kind === "split" ? node.children.some((c) => isWithin(d, id, c)) : false;
}
/**
* Places node `added` beside node `target` on `side`, taking `share` of
* target's space. Joins the parent split when its orientation matches;
* otherwise wraps target in a new split, which takes over target's place and
* pane constraints (constraints belong to the slot in the parent's axis).
*/
function placeBeside(d, target, added, side, share) {
	const { orientation, before } = axisOf(side);
	const s = Math.min(.95, Math.max(.05, share));
	const parent = parentOf(d, target);
	const targetNode = d.nodes[target];
	if (!targetNode) return;
	if (!parent && targetNode.kind === "split" && targetNode.orientation === orientation) {
		const sizes = targetNode.sizes.map((x) => x * (1 - s));
		d.nodes[target] = {
			...targetNode,
			children: before ? [added, ...targetNode.children] : [...targetNode.children, added],
			sizes: before ? [s, ...sizes] : [...sizes, s],
			basisPx: void 0
		};
		return;
	}
	if (parent && parent.orientation === orientation) {
		const at = parent.children.indexOf(target);
		const own = parent.sizes[at] ?? 0;
		const children = [...parent.children];
		const sizes = [...parent.sizes];
		sizes[at] = own * (1 - s);
		children.splice(before ? at : at + 1, 0, added);
		sizes.splice(before ? at : at + 1, 0, own * s);
		d.nodes[parent.id] = {
			...parent,
			children,
			sizes,
			basisPx: void 0
		};
		return;
	}
	const splitId = freshId(d, "split");
	const { pane, collapsed } = targetNode;
	d.nodes[target] = {
		...targetNode,
		pane: void 0,
		collapsed: void 0
	};
	d.nodes[splitId] = {
		kind: "split",
		id: splitId,
		orientation,
		children: before ? [added, target] : [target, added],
		sizes: before ? [s, 1 - s] : [1 - s, s],
		...pane ? { pane } : {},
		...collapsed ? { collapsed } : {}
	};
	if (parent) {
		const current = d.nodes[parent.id];
		if (current?.kind === "split") d.nodes[parent.id] = {
			...current,
			children: current.children.map((c) => c === target ? splitId : c)
		};
	} else replaceRoot(d, target, splitId);
}
/** Takes `panel` out of its group or border; the neighbour to the right (else left) becomes active (a border's open view stays open on the neighbour). */
function detachPanel(d, panel) {
	const side = borderOf(d, panel);
	const border = side ? d.borders[side] : void 0;
	if (side && border) {
		const at = border.panels.indexOf(panel);
		const panels = border.panels.filter((p) => p !== panel);
		const open = border.open === panel ? panels[at] ?? panels[at - 1] ?? null : border.open;
		d.borders[side] = {
			...border,
			panels,
			open
		};
		return null;
	}
	const group = groupOf(d, panel);
	if (!group) return null;
	const at = group.panels.indexOf(panel);
	const panels = group.panels.filter((p) => p !== panel);
	const active = group.active === panel ? panels[at] ?? panels[at - 1] ?? null : group.active;
	const next = {
		...group,
		panels,
		active
	};
	d.nodes[group.id] = next;
	return next;
}
/** Inserts `panel` at `to`; returns false (nothing changed) when the target cannot take it. */
function insertPanel(d, panel, to, activate, home = null) {
	if (to.type === "border") {
		const border = d.borders[to.side] ?? {
			panels: [],
			open: null,
			sizePx: 240
		};
		const index = Math.min(border.panels.length, Math.max(0, to.index ?? border.panels.length));
		const panels = [...border.panels];
		panels.splice(index, 0, panel);
		d.borders[to.side] = {
			...border,
			panels,
			open: activate || border.open === null ? panel : border.open
		};
		return true;
	}
	if (to.type === "group") {
		const group = d.nodes[to.group];
		if (group?.kind !== "group" || group.locked) return false;
		const activeAt = group.active ? group.panels.indexOf(group.active) + 1 : group.panels.length;
		const index = Math.min(group.panels.length, Math.max(0, to.index ?? activeAt));
		const panels = [...group.panels];
		panels.splice(index, 0, panel);
		d.nodes[group.id] = {
			...group,
			panels,
			active: activate || group.active === null ? panel : group.active
		};
		if (activate) d.activeGroup = group.id;
		return true;
	}
	const groupId = freshId(d, "group");
	d.nodes[groupId] = {
		kind: "group",
		id: groupId,
		panels: [panel],
		active: panel
	};
	if (to.type === "float") openFloat(d, groupId, to, home);
	else if (to.type === "root" && d.root === null) d.root = groupId;
	else {
		const target = to.type === "root" ? d.root : to.node;
		if (target === null || !(target in d.nodes)) {
			delete d.nodes[groupId];
			return false;
		}
		placeBeside(d, target, groupId, to.side, to.size ?? (to.type === "root" ? DEFAULT_ROOT_SHARE : DEFAULT_SPLIT_SHARE));
	}
	if (activate) d.activeGroup = groupId;
	return true;
}
/** Removes node `id` from its parent split (its share goes to the siblings when sizes renormalise). */
function removeFromParent(d, id) {
	const parent = parentOf(d, id);
	if (!parent) {
		replaceRoot(d, id, null);
		return;
	}
	const at = parent.children.indexOf(id);
	d.nodes[parent.id] = {
		...parent,
		children: parent.children.filter((c) => c !== id),
		sizes: parent.sizes.filter((_, i) => i !== at)
	};
}
/** True when panel `panel` sits in a group or a border. */
const isHeld = (d, panel) => groupOf(d, panel) !== null || borderOf(d, panel) !== null;
/** Where a new panel goes when the action names no target: the active group, else the first unlocked group, else a new root group. */
function defaultTarget(d) {
	const active = d.activeGroup ? d.nodes[d.activeGroup] : void 0;
	if (active?.kind === "group" && !active.locked) return {
		type: "group",
		group: active.id
	};
	const open = Object.values(d.nodes).find((n) => n.kind === "group" && !n.locked);
	return open ? {
		type: "group",
		group: open.id
	} : {
		type: "root",
		side: "right"
	};
}
function panelFrom(init) {
	const { id, component, title, ...rest } = init;
	return {
		id,
		component,
		title: title ?? id,
		...rest
	};
}
/** The group a target lands in when it names an existing group; null for splits, roots and borders. */
const targetGroup = (to) => to.type === "group" ? to.group : null;
/** DK136: a structural change outside the maximised node restores the main area first. */
function restoreUnlessInside(d, group) {
	if (d.maximized === null) return;
	if (group !== null && isWithin(d, group, d.maximized)) return;
	d.maximized = null;
}
/** Applies one action to the draft; false means "refused", and `reduce` returns the input unchanged. */
function apply(d, action) {
	if (d.locked && (LOCKED_REFUSES.has(action.type) || action.type === "add-panel" && !(action.panel.id in d.panels))) return false;
	switch (action.type) {
		case "add-panel": {
			if (action.panel.id in d.panels) return apply(d, {
				type: "activate",
				panel: action.panel.id
			});
			const to = action.to ?? defaultTarget(d);
			if (to.type !== "border") restoreUnlessInside(d, targetGroup(to));
			d.panels[action.panel.id] = panelFrom(action.panel);
			return insertPanel(d, action.panel.id, to, action.activate ?? true);
		}
		case "close-panel": {
			const panel = d.panels[action.panel];
			const group = groupOf(d, action.panel);
			if (!panel || panel.closable === false || (group ? group.locked : borderOf(d, action.panel) === null)) return false;
			detachPanel(d, action.panel);
			delete d.panels[action.panel];
			return true;
		}
		case "move-panel": {
			const panel = d.panels[action.panel];
			const from = groupOf(d, action.panel);
			if (!panel || !isHeld(d, action.panel) || panel.draggable === false || from?.locked) return false;
			const to = action.to;
			if (from && to.type === "split" && from.panels.length === 1 && isWithin(d, from.id, to.node)) return false;
			const fromFloat = from ? floatOf(d, from.id) : null;
			const holder = fromFloat !== null ? d.floats[fromFloat] : void 0;
			if (to.type === "float" && from?.panels.length === 1 && holder?.root === from.id && !to.popout === !holder.popout) return false;
			if (to.type !== "border" && to.type !== "float") restoreUnlessInside(d, targetGroup(to));
			detachPanel(d, action.panel);
			return insertPanel(d, action.panel, to, true, from && fromFloat === null ? from.id : holder?.home ?? null);
		}
		case "move-group": {
			const group = d.nodes[action.group];
			if (group?.kind !== "group" || group.locked) return false;
			const to = action.to;
			if (to.type === "group" || to.type === "border") {
				if (to.type === "group") {
					const target = d.nodes[to.group];
					if (target?.kind !== "group" || target.locked || target.id === group.id) return false;
					restoreUnlessInside(d, target.id);
				}
				const movable = group.panels.filter((p) => d.panels[p]?.draggable !== false);
				if (movable.length === 0) return false;
				const landing = to.type === "group" ? d.nodes[to.group] : d.borders[to.side];
				const count = landing && "panels" in landing ? landing.panels.length : 0;
				const base = Math.min(count, Math.max(0, to.index ?? count));
				const keepActive = group.active !== null && movable.includes(group.active) ? group.active : movable[0];
				movable.forEach((p, i) => {
					detachPanel(d, p);
					insertPanel(d, p, {
						...to,
						index: base + i
					}, p === keepActive);
				});
				const rest = d.nodes[group.id];
				if (rest?.kind === "group" && rest.panels.length === 0) {
					removeFromParent(d, group.id);
					delete d.nodes[group.id];
				}
				if (to.type === "group") d.activeGroup = to.group;
				return true;
			}
			if (to.type === "float") {
				const home = floatOf(d, group.id);
				if (home !== null && d.floats[home]?.root === group.id && !to.popout === !d.floats[home]?.popout) return false;
				removeFromParent(d, group.id);
				openFloat(d, group.id, to, null);
				d.activeGroup = group.id;
				return true;
			}
			if (d.root === group.id) return false;
			if (to.type === "split" && isWithin(d, to.node, group.id)) return false;
			d.maximized = null;
			removeFromParent(d, group.id);
			const target = to.type === "root" ? d.root : to.node;
			if (target === null || !(target in d.nodes)) return false;
			placeBeside(d, target, group.id, to.side, to.size ?? (to.type === "root" ? DEFAULT_ROOT_SHARE : DEFAULT_SPLIT_SHARE));
			d.activeGroup = group.id;
			return true;
		}
		case "split": {
			const group = groupOf(d, action.panel);
			if (!group) return false;
			restoreUnlessInside(d, null);
			return apply(d, {
				type: "move-panel",
				panel: action.panel,
				to: {
					type: "split",
					node: group.id,
					side: action.side
				}
			});
		}
		case "resize": {
			const split = d.nodes[action.split];
			if (split?.kind !== "split" || action.sizes.length !== split.children.length) return false;
			d.nodes[split.id] = {
				...split,
				sizes: normalizeFractions(action.sizes),
				basisPx: action.basisPx
			};
			action.collapsed?.forEach((c, i) => {
				const childId = split.children[i];
				const child = childId === void 0 ? void 0 : d.nodes[childId];
				if (child && (child.collapsed ?? false) !== c) d.nodes[child.id] = {
					...child,
					collapsed: c
				};
			});
			return true;
		}
		case "activate": {
			const side = borderOf(d, action.panel);
			const border = side ? d.borders[side] : void 0;
			if (side && border) {
				d.borders[side] = {
					...border,
					open: action.panel
				};
				return true;
			}
			const group = groupOf(d, action.panel);
			if (!group) return false;
			d.nodes[group.id] = {
				...group,
				active: action.panel
			};
			d.activeGroup = group.id;
			return true;
		}
		case "rename": {
			const panel = d.panels[action.panel];
			const title = action.title.trim();
			if (!panel || title === "") return false;
			d.panels[panel.id] = {
				...panel,
				title
			};
			return true;
		}
		case "collapse":
		case "expand": {
			const node = d.nodes[action.node];
			if (!node || !parentOf(d, node.id) || !node.pane?.collapsible) return false;
			d.nodes[node.id] = {
				...node,
				collapsed: action.type === "collapse"
			};
			return true;
		}
		case "set-locked": {
			const group = d.nodes[action.group];
			if (group?.kind !== "group") return false;
			d.nodes[group.id] = {
				...group,
				locked: action.locked
			};
			return true;
		}
		case "set-params": {
			const panel = d.panels[action.panel];
			if (!panel) return false;
			d.panels[panel.id] = {
				...panel,
				params: action.params
			};
			return true;
		}
		case "load":
		case "reset":
			Object.assign(d, draftOf(action.layout));
			return true;
		case "maximize": {
			const node = d.nodes[action.node];
			const mode = action.mode ?? "group";
			if (!node || floatOf(d, node.id) !== null || mode === "group" && d.root === node.id || mode === "zen" && node.kind !== "group") return false;
			d.maximized = node.id;
			d.maximizeMode = mode;
			if (node.kind === "group") d.activeGroup = node.id;
			return true;
		}
		case "restore-size":
			d.maximized = null;
			return true;
		case "set-border": {
			const border = d.borders[action.side];
			if (!border) return false;
			const open = action.open === void 0 ? border.open : action.open;
			if (open !== null && !border.panels.includes(open)) return false;
			const sizePx = action.sizePx === void 0 ? border.sizePx : Math.max(0, action.sizePx);
			d.borders[action.side] = {
				...border,
				open,
				sizePx,
				last: open === null ? border.open ?? border.last ?? null : open
			};
			return true;
		}
		case "set-view-mode": {
			const panel = d.panels[action.panel];
			if (!panel) return false;
			const { viewMode: _previous, ...rest } = panel;
			d.panels[panel.id] = action.mode === "docked" ? rest : {
				...rest,
				viewMode: action.mode
			};
			return true;
		}
		case "set-layout-locked":
			d.locked = action.locked;
			return true;
		case "float":
		case "popout": {
			const to = {
				type: "float",
				bounds: action.bounds,
				...action.type === "popout" ? { popout: action.kind ?? "window" } : {}
			};
			return apply(d, {
				type: "move-panel",
				panel: action.panel,
				to
			});
		}
		case "dock": {
			const float = d.floats[action.float];
			if (!float) return false;
			const groups = groupsBelow(d, float.root);
			const home = float.home !== void 0 && d.nodes[float.home]?.kind === "group" && floatOf(d, float.home) === null ? float.home : null;
			const to = action.to ?? (home !== null ? {
				type: "group",
				group: home
			} : d.root === null ? {
				type: "root",
				side: "right"
			} : {
				type: "root",
				side: "right",
				size: DEFAULT_ROOT_SHARE
			});
			if (to.type === "float") return false;
			if (to.type === "group" || to.type === "border") {
				const target = to.type === "group" ? d.nodes[to.group] : void 0;
				if (to.type === "group" && (target?.kind !== "group" || target.locked || floatOf(d, target.id) === action.float)) return false;
				const active = groups.find((g) => g.id === d.activeGroup)?.active ?? groups[0]?.active ?? null;
				const panels = groups.flatMap((g) => g.panels);
				const count = to.type === "group" ? target?.kind === "group" ? target.panels.length : 0 : d.borders[to.side]?.panels.length ?? 0;
				const base = Math.min(count, Math.max(0, to.index ?? count));
				panels.forEach((p, i) => {
					detachPanel(d, p);
					insertPanel(d, p, {
						...to,
						index: base + i
					}, p === active);
				});
				if (to.type === "group") d.activeGroup = to.group;
				delete d.floats[action.float];
				return true;
			}
			if (to.type === "split" && floatOf(d, to.node) === action.float) return false;
			delete d.floats[action.float];
			if (d.root === null) d.root = float.root;
			else {
				const target = to.type === "root" ? d.root : to.node;
				if (!(target in d.nodes)) return false;
				restoreUnlessInside(d, null);
				placeBeside(d, target, float.root, to.side, to.size ?? (to.type === "root" ? DEFAULT_ROOT_SHARE : DEFAULT_SPLIT_SHARE));
			}
			const first = groups[0];
			if (first) d.activeGroup = first.id;
			return true;
		}
		case "set-float-bounds": {
			const float = d.floats[action.float];
			if (!float) return false;
			d.floats[action.float] = {
				...float,
				bounds: cleanBounds(action.bounds)
			};
			return true;
		}
	}
}
/** Every group at or below node `id`, in tree order. */
function groupsBelow(d, id) {
	const node = d.nodes[id];
	if (node?.kind === "group") return [node];
	return node?.kind === "split" ? node.children.flatMap((c) => groupsBelow(d, c)) : [];
}
/** Normalises one subtree; returns the id that now stands for it, or null when it vanished. */
function normalizeNode(d, id, out) {
	const node = d.nodes[id];
	if (!node || id in out) return null;
	if (node.kind === "group") {
		const panels = node.panels.filter((p, i) => p in d.panels && node.panels.indexOf(p) === i);
		if (panels.length === 0 && !node.keepWhenEmpty) return null;
		const active = node.active !== null && panels.includes(node.active) ? node.active : panels[0] ?? null;
		out[id] = {
			...node,
			panels,
			active
		};
		return id;
	}
	const children = [];
	const sizes = [];
	node.children.forEach((childId, i) => {
		const share = node.sizes[i] ?? 0;
		const kept = normalizeNode(d, childId, out);
		if (kept === null) return;
		const child = out[kept];
		if (child?.kind === "split" && child.orientation === node.orientation) {
			const inner = normalizeFractions(child.sizes);
			child.children.forEach((c, k) => {
				children.push(c);
				sizes.push(share * (inner[k] ?? 0));
			});
			delete out[kept];
			return;
		}
		children.push(kept);
		sizes.push(share);
	});
	if (children.length === 0) return null;
	if (children.length === 1) {
		const only = children[0] ?? id;
		const child = out[only];
		if (child) out[only] = {
			...child,
			pane: node.pane,
			collapsed: node.collapsed
		};
		return only;
	}
	const childrenChanged = children.length !== node.children.length || children.some((c, i) => c !== node.children[i]);
	out[id] = {
		...node,
		children,
		sizes: normalizeFractions(sizes),
		...childrenChanged ? { basisPx: void 0 } : {}
	};
	return id;
}
/** Structural equality over JSON-shaped values (undefined fields count as absent). */
function same(a, b) {
	if (a === b) return true;
	if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return false;
	if (Array.isArray(a) || Array.isArray(b)) return Array.isArray(a) && Array.isArray(b) && a.length === b.length && a.every((x, i) => same(x, b[i]));
	const ka = Object.entries(a).filter(([, v]) => v !== void 0);
	const kb = Object.entries(b).filter(([, v]) => v !== void 0);
	if (ka.length !== kb.length) return false;
	const bm = new Map(kb);
	return ka.every(([k, v]) => bm.has(k) && same(v, bm.get(k)));
}
/** Normalises the draft and re-uses every node and panel object that did not change. */
function finish(d, previous, version = previous.version) {
	const out = {};
	const root = d.root === null ? null : normalizeNode(d, d.root, out);
	const floats = {};
	for (const [fid, f] of Object.entries(d.floats)) {
		const kept = normalizeNode(d, f.root, out);
		if (kept === null) continue;
		const keptNode = out[kept];
		if (keptNode && (keptNode.pane || keptNode.collapsed)) out[kept] = {
			...keptNode,
			pane: void 0,
			collapsed: void 0
		};
		const home = f.home !== void 0 && f.home in out ? f.home : void 0;
		const next = {
			root: kept,
			bounds: f.bounds,
			...f.popout ? { popout: f.popout } : {},
			...home !== void 0 ? { home } : {}
		};
		const before = previous.floats?.[fid];
		floats[fid] = before && same(next, before) ? before : next;
	}
	const inGroups = new Set(Object.values(out).flatMap((n) => n.kind === "group" ? n.panels : []));
	const borders = {};
	for (const side of SIDES) {
		const border = d.borders[side];
		if (!border) continue;
		const panels = border.panels.filter((p, i) => p in d.panels && !inGroups.has(p) && border.panels.indexOf(p) === i && !SIDES.some((s) => s !== side && SIDES.indexOf(s) < SIDES.indexOf(side) && d.borders[s]?.panels.includes(p)));
		const open = border.open !== null && panels.includes(border.open) ? border.open : null;
		const last = border.last !== void 0 && border.last !== null && panels.includes(border.last) ? border.last : void 0;
		const next = {
			panels,
			open,
			sizePx: border.sizePx,
			...last !== void 0 ? { last } : {}
		};
		const before = previous.borders?.[side];
		borders[side] = before && same(next, before) ? before : next;
	}
	const held = /* @__PURE__ */ new Set([...inGroups, ...Object.values(borders).flatMap((b) => b.panels)]);
	const panels = {};
	for (const id of held) {
		const panel = d.panels[id];
		if (panel) panels[id] = same(panel, previous.panels[id]) ? previous.panels[id] ?? panel : panel;
	}
	const nodes = {};
	for (const [id, node] of Object.entries(out)) nodes[id] = same(node, previous.nodes[id]) ? previous.nodes[id] ?? node : node;
	const activeOk = d.activeGroup !== null && nodes[d.activeGroup]?.kind === "group";
	const firstGroup = Object.values(nodes).find((n) => n.kind === "group")?.id ?? null;
	const maximized = d.maximized !== null && d.maximized in nodes ? d.maximized : null;
	const next = {
		version,
		root,
		nodes,
		panels,
		activeGroup: activeOk ? d.activeGroup : firstGroup,
		...maximized !== null ? {
			maximized,
			...d.maximizeMode === "zen" ? { maximizeMode: "zen" } : {}
		} : {},
		...Object.keys(borders).length > 0 ? { borders } : {},
		...d.locked ? { locked: true } : {},
		...Object.keys(floats).length > 0 ? { floats } : {}
	};
	return same(next, previous) ? previous : next;
}
/**
* Applies `action` to `layout` (DK119). Pure, never throws on a well-formed
* action, normalises the result (DK133) and returns `layout` itself when
* nothing changed (DK134).
*/
function reduce(layout, action) {
	const d = draftOf(layout);
	if (!apply(d, action)) return layout;
	return finish(d, layout, action.type === "load" || action.type === "reset" ? action.layout.version : layout.version);
}
/** Normalises a layout built by hand (or restored) without applying an action. */
function normalize(layout) {
	return finish(draftOf(layout), layout);
}
//#endregion
export { DEFAULT_BORDER_PX, DEFAULT_FLOAT_BOUNDS, borderOf, emptyLayout, floatOf, groupOf, normalize, parentOf, reduce };
