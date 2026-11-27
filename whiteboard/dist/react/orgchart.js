"use client";
import { point, unionBoxes } from "../core/geometry.js";
import { elbowPath, layoutTree, nearestInDirection, translateLayout } from "../core/tree.js";
import { buildOrgForest, orgAccess, reportCount, revealInOrg, searchOrg } from "../core/orgchart.js";
import { commandFor, strokeOf } from "./keys.js";
import { NO_PAN_ATTR, usePanZoom } from "./pan-zoom.js";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
//#region src/react/orgchart.tsx
/** The org chart's default keys, in the keyboard kit's grammar. Pass `keymap` to rebind. */
const ORG_CHART_KEYMAP = {
	up: ["ArrowUp"],
	down: ["ArrowDown"],
	left: ["ArrowLeft"],
	right: ["ArrowRight"],
	toggle: ["Enter", "Space"],
	first: ["Home"]
};
const ORG_DIRECTIONS = {
	up: "up",
	down: "down",
	left: "left",
	right: "right"
};
const DEFAULT_CARD = {
	w: 196,
	h: 64
};
const FOREST_GAP = 56;
function nodesAtDepth(forest, depth) {
	const out = [];
	const walk = (n, d) => {
		if (d >= depth && n.children.length > 0) out.push(n.person.id);
		for (const c of n.children) walk(c, d + 1);
	};
	for (const r of forest) walk(r, 0);
	return out;
}
/** Org chart state: the forest built from a flat people list, collapse, search that reveals hits, arrow keys and pan/zoom. Draw it with `OrgChartCanvas`. */
function useOrgChart(options) {
	const { people } = options;
	const forest = useMemo(() => buildOrgForest(people), [people]);
	const [own, setOwn] = useState(() => new Set(nodesAtDepth(forest, options.initialDepth ?? 2)));
	const collapsed = options.collapsed ?? own;
	const onCollapsed = useRef(options.onCollapsedChange);
	onCollapsed.current = options.onCollapsedChange;
	const setCollapsed = useCallback((next) => {
		setOwn(next);
		onCollapsed.current?.(next);
	}, []);
	const [ownSelected, setOwnSelected] = useState(() => options.defaultSelectedId === void 0 ? forest[0]?.person.id ?? null : options.defaultSelectedId);
	const selectedId = options.selectedId === void 0 ? ownSelected : options.selectedId;
	const onSelected = useRef(options.onSelectedIdChange);
	onSelected.current = options.onSelectedIdChange;
	const setSelected = useCallback((id) => {
		setOwnSelected(id);
		onSelected.current?.(id);
	}, []);
	const [query, setQueryState] = useState("");
	const [matches, setMatches] = useState([]);
	const [activeMatch, setActive] = useState(0);
	const pan = usePanZoom();
	const card = options.card ?? DEFAULT_CARD;
	const layout = useMemo(() => {
		const access = orgAccess(collapsed, card);
		let x = 0;
		const parts = [];
		for (const root of forest) {
			const l = layoutTree(root, access, {
				direction: "down",
				siblingGap: options.siblingGap ?? 14,
				levelGap: options.levelGap ?? 40
			});
			parts.push(translateLayout(l, point(x - l.bounds.x, 0)));
			x += l.bounds.w + FOREST_GAP;
		}
		return {
			nodes: new Map(parts.flatMap((p) => [...p.nodes])),
			links: parts.flatMap((p) => p.links),
			bounds: unionBoxes(parts.map((p) => p.bounds)) ?? {
				x: 0,
				y: 0,
				w: 0,
				h: 0
			}
		};
	}, [
		forest,
		collapsed,
		card,
		options.siblingGap,
		options.levelGap
	]);
	const view = useRef({
		pan,
		layout
	});
	view.current = {
		pan,
		layout
	};
	const focus = useCallback((id) => {
		const n = view.current.layout.nodes.get(id);
		if (n) view.current.pan.centerOn(point(n.x + n.w / 2, n.y + n.h / 2));
	}, []);
	const [pendingFocus, setPendingFocus] = useState(null);
	useEffect(() => {
		if (pendingFocus && layout.nodes.has(pendingFocus)) {
			focus(pendingFocus);
			setPendingFocus(null);
		}
	}, [
		pendingFocus,
		layout,
		focus
	]);
	const fitted = useRef(false);
	const viewportW = pan.viewport.w;
	useEffect(() => {
		if (fitted.current || viewportW === 0) return;
		fitted.current = true;
		view.current.pan.fit(view.current.layout.bounds, 32);
	}, [viewportW]);
	const goTo = (id) => {
		setSelected(id);
		setPendingFocus(id);
	};
	const api = {
		forest,
		layout,
		collapsed,
		selectedId,
		query,
		matches,
		activeMatch,
		pan,
		focus,
		select: setSelected,
		toggle(id) {
			const next = new Set(collapsed);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			setCollapsed(next);
		},
		expandAll: () => setCollapsed(/* @__PURE__ */ new Set()),
		collapseAll: () => setCollapsed(new Set(nodesAtDepth(forest, 0))),
		setQuery(q) {
			setQueryState(q);
			const hits = searchOrg(people, q, options.searchFields);
			setMatches(hits);
			setActive(0);
			const first = hits[0];
			if (first) {
				setCollapsed(revealInOrg(people, collapsed, hits));
				goTo(first);
			}
		},
		nextMatch(step = 1) {
			if (matches.length === 0) return;
			const i = (activeMatch + step + matches.length) % matches.length;
			setActive(i);
			const id = matches[i];
			if (id) goTo(id);
		},
		fit: () => pan.fit(layout.bounds, 32),
		onKeyDown(e) {
			const command = commandFor(strokeOf(e.nativeEvent), options.keymap ? {
				...ORG_CHART_KEYMAP,
				...options.keymap
			} : ORG_CHART_KEYMAP);
			const dir = command ? ORG_DIRECTIONS[command] : void 0;
			if (dir && selectedId) {
				const next = nearestInDirection(layout, selectedId, dir);
				if (next) goTo(next);
				e.preventDefault();
			} else if (command === "toggle" && selectedId) {
				api.toggle(selectedId);
				e.preventDefault();
			} else if (command === "first" && forest[0]) {
				goTo(forest[0].person.id);
				e.preventDefault();
			}
		}
	};
	return api;
}
/** The headless org chart: a `tree` of person cards over elbow links on a pan/zoom surface, focus tracked by aria-activedescendant. */
function OrgChartCanvas({ controller: c, renderCard, renderLink, className, classNames = {}, label = "Org chart", children }) {
	const prefix = useId();
	const domId = (id) => `${prefix}-${id}`;
	const matchSet = useMemo(() => new Set(c.matches), [c.matches]);
	const visible = [];
	const walk = (n) => {
		const laid = c.layout.nodes.get(n.person.id);
		if (!laid) return;
		visible.push({
			node: n,
			laid
		});
		if (!c.collapsed.has(n.person.id)) n.children.forEach(walk);
	};
	c.forest.forEach(walk);
	const b = c.layout.bounds;
	const svgStyle = {
		position: "absolute",
		left: b.x,
		top: b.y,
		width: Math.max(1, b.w),
		height: Math.max(1, b.h),
		overflow: "visible"
	};
	return /* @__PURE__ */ jsxs("div", {
		ref: c.pan.ref,
		...c.pan.surfaceProps,
		className,
		"data-orgchart": "",
		children: [/* @__PURE__ */ jsx("div", {
			role: "tree",
			"aria-label": label,
			tabIndex: 0,
			"aria-activedescendant": c.selectedId ? domId(c.selectedId) : void 0,
			onKeyDown: c.onKeyDown,
			className: classNames.surface,
			style: {
				position: "absolute",
				inset: 0,
				outline: "none"
			},
			children: /* @__PURE__ */ jsxs("div", {
				style: c.pan.worldStyle,
				children: [/* @__PURE__ */ jsx("svg", {
					"aria-hidden": true,
					style: svgStyle,
					viewBox: `${b.x} ${b.y} ${Math.max(1, b.w)} ${Math.max(1, b.h)}`,
					children: c.layout.links.map((link) => {
						const path = elbowPath(link);
						return renderLink ? /* @__PURE__ */ jsx("g", { children: renderLink({
							link,
							path
						}) }, link.to) : /* @__PURE__ */ jsx("path", {
							d: path,
							fill: "none",
							stroke: "currentColor",
							strokeOpacity: .3,
							strokeWidth: 1.5,
							className: classNames.link
						}, link.to);
					})
				}), visible.map(({ node, laid }) => {
					const id = node.person.id;
					const selected = id === c.selectedId;
					const match = matchSet.has(id);
					const activeMatch = c.matches[c.activeMatch] === id;
					const isCollapsed = c.collapsed.has(id);
					return /* @__PURE__ */ jsx("div", {
						id: domId(id),
						role: "treeitem",
						"aria-level": laid.depth + 1,
						"aria-selected": selected,
						"aria-expanded": node.children.length > 0 ? !isCollapsed : void 0,
						"aria-label": [node.person.name, node.person.title].filter(Boolean).join(", "),
						"data-person-id": id,
						"data-depth": laid.depth,
						"data-selected": selected ? "" : void 0,
						"data-match": match ? "" : void 0,
						"data-active-match": activeMatch ? "" : void 0,
						[NO_PAN_ATTR]: "",
						className: classNames.card,
						style: {
							position: "absolute",
							left: laid.x,
							top: laid.y,
							width: laid.w,
							height: laid.h
						},
						onPointerDown: () => c.select(id),
						children: renderCard ? renderCard({
							node,
							laid,
							selected,
							match,
							activeMatch,
							collapsed: isCollapsed,
							total: reportCount(node),
							controller: c
						}) : node.person.name
					}, id);
				})]
			})
		}), children]
	});
}
//#endregion
export { ORG_CHART_KEYMAP, OrgChartCanvas, useOrgChart };
