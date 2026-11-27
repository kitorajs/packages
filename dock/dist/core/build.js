import { SIDES } from "./vocabulary.js";
import { normalize } from "./reduce.js";
//#region src/core/build.ts
const isSplit = (spec) => "orientation" in spec;
/** The `PaneConstraints` part of a spec, without undefined keys. */
function paneOf(spec) {
	const pane = {
		...spec.minPx !== void 0 ? { minPx: spec.minPx } : {},
		...spec.maxPx !== void 0 ? { maxPx: spec.maxPx } : {},
		...spec.priority !== void 0 ? { priority: spec.priority } : {},
		...spec.collapsible !== void 0 ? { collapsible: spec.collapsible } : {},
		...spec.collapsedPx !== void 0 ? { collapsedPx: spec.collapsedPx } : {}
	};
	return Object.keys(pane).length > 0 ? pane : void 0;
}
/** Fractions for a split's children: explicit sizes as given, the rest sharing what is left equally. */
function sizesOf(children) {
	const given = children.reduce((a, c) => a + (c.size ?? 0), 0);
	const unsized = children.filter((c) => c.size === void 0).length;
	const each = unsized > 0 ? Math.max(0, 1 - given) / unsized : 0;
	return children.map((c) => c.size ?? each);
}
/**
* Builds a normalised `DockLayout` from a nested spec (or null for an empty
* dock). Panel ids must be unique across the whole spec; a repeated id keeps
* its first occurrence.
*/
function createLayout(spec, extras = {}) {
	const nodes = {};
	const panels = {};
	const counters = {
		split: 0,
		group: 0
	};
	let activeGroup = null;
	const build = (s) => {
		const pane = paneOf(s);
		if (isSplit(s)) {
			const id = s.id ?? `split${++counters.split}`;
			const children = s.children.map(build);
			nodes[id] = {
				kind: "split",
				id,
				orientation: s.orientation,
				children,
				sizes: sizesOf(s.children),
				...pane ? { pane } : {},
				...s.collapsed ? { collapsed: true } : {}
			};
			return id;
		}
		const id = s.id ?? `group${++counters.group}`;
		const ids = [];
		for (const p of s.panels) {
			if (p.id in panels) continue;
			const { title, ...rest } = p;
			panels[p.id] = {
				...rest,
				title: title ?? p.id
			};
			ids.push(p.id);
		}
		const group = {
			kind: "group",
			id,
			panels: ids,
			active: s.active !== void 0 && ids.includes(s.active) ? s.active : ids[0] ?? null,
			...pane ? { pane } : {},
			...s.locked ? { locked: true } : {},
			...s.keepWhenEmpty ? { keepWhenEmpty: true } : {},
			...s.tabPosition ? { tabPosition: s.tabPosition } : {},
			...s.collapsed ? { collapsed: true } : {}
		};
		nodes[id] = group;
		activeGroup ??= id;
		return id;
	};
	const root = spec ? build(spec) : null;
	const borders = {};
	for (const side of SIDES) {
		const b = extras.borders?.[side];
		if (!b) continue;
		const ids = [];
		for (const p of b.panels) {
			if (p.id in panels) continue;
			const { title, ...rest } = p;
			panels[p.id] = {
				...rest,
				title: title ?? p.id
			};
			ids.push(p.id);
		}
		borders[side] = {
			panels: ids,
			open: b.open === null ? null : b.open !== void 0 && ids.includes(b.open) ? b.open : ids[0] ?? null,
			sizePx: b.sizePx ?? 240
		};
	}
	return normalize({
		version: 1,
		root,
		nodes,
		panels,
		activeGroup,
		...Object.keys(borders).length > 0 ? { borders } : {}
	});
}
//#endregion
export { createLayout };
