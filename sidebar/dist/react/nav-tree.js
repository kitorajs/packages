"use client";
import { flattenNav } from "../core/model.js";
import { rollupItem, rollupSection } from "../core/badge.js";
import { matchActive } from "../core/match.js";
import { filterNav, isEmptyFilter } from "../core/filter.js";
import { canDropAt, locate, moveNavItems, siblingMove } from "../core/moves.js";
import { rowOffsets, scrollToRow, virtualWindow } from "../core/virtual.js";
import { useSidebarContext, useSidebarSelector } from "./context.js";
import { scrollIntoOwnScroller } from "./scroll-into-own-scroller.js";
import { memo, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { DndProvider, projectTreeDrop, useDnd, useDndSelector, useSortable, withTreeDestination } from "@kitora/dnd";
import { KEYBOARD_OWNS_ATTR, ROVING_ITEM_ATTR, ROVING_LABEL_ATTR, useRoving } from "@kitora/keyboard/roving";
import { isChildPress } from "@kitora/primitives/dom";
//#region src/react/nav-tree.tsx
/** Px per depth level: the row indent and the drag offset that changes depth by one. */
const NAV_INDENT_PX = 14;
/** Marks controls inside a row (hover actions, the toggle) so a click on them neither navigates nor toggles the row. */
const NAV_CONTROL_ATTR = "data-nav-control";
/** Marks the expand toggle inside a row. */
const NAV_TOGGLE_ATTR = "data-nav-toggle";
/** Marks the row's link (the stretched anchor Enter clicks). */
const NAV_LINK_ATTR = "data-nav-link";
/** Marks the element a row's context menu listens on (Shift+F10 dispatches there). */
const NAV_MENU_TRIGGER_ATTR = "data-nav-menu-trigger";
/** A row's absolute index in the flat row list (stable under virtualisation; the roving source reads it). */
const NAV_INDEX_ATTR = "data-nav-index";
/** Space above a section header, px: part of the header row, so the virtualiser's heights match what the ui draws. */
const SECTION_GAP_PX = 8;
/** Row count above which `NavTree` virtualises by default (S74). */
const VIRTUALIZE_THRESHOLD = 300;
/** Rows rendered beyond each edge of the viewport while virtualised. */
const VIRTUAL_OVERSCAN = 8;
/**
* The middle share of an item row that nests a dropped item into it when `NavTree`'s `insideBand` is `true`: 0.25 on
* each side of the row's middle, so the middle half nests and the top and bottom quarters place before and after.
*/
const NAV_INSIDE_BAND = .25;
/**
* Where a pointer drag's preview sits: its top-left corner 8 px right of the pointer and a row plus 4 px below it, so it
* never covers the row under the pointer, the drop line on that row's edge or the "into" mark (the line is drawn by the
* tree, not the dnd kit's top-layer indicator, so a preview over the pointer would hide it).
*/
const NAV_PREVIEW_OFFSET = (box) => ({
	x: 8,
	y: box.height + 4
});
/**
* The tree's auto-scroll: only toward a row still out of sight. A tree whose rows all show (a sidebar near the window's
* bottom) never scrolls the page while the pointer nears the edge to drop on the last row, so the drop lands where the
* line showed instead of on empty space below the moved rows.
*/
const NAV_AUTO_SCROLL = { towardTargets: true };
/** Fallback row height, px, when `--sb-row-h` cannot be read (the compact 28 px row). */
const FALLBACK_ROW_PX = 28;
/** `value` escaped for a double-quoted attribute selector (no `CSS.escape` in every test DOM). */
function attrValue(value) {
	return value.replace(/["\\]/g, "\\$&");
}
/** The default link: a plain anchor. */
function defaultLink({ children, ...props }) {
	return /* @__PURE__ */ jsx("a", {
		...props,
		children
	});
}
/** The dnd tree rows for the projection: sections at depth 0, items below, pseudo rows left out. */
function treeRows(rows) {
	const out = [];
	const counts = /* @__PURE__ */ new Map();
	let sectionIndex = 0;
	for (const row of rows) if (row.kind === "section") {
		const node = {
			id: row.id,
			data: row.id,
			children: []
		};
		out.push({
			id: row.id,
			data: row.id,
			parentId: null,
			depth: 0,
			index: sectionIndex++,
			childCount: row.section.items.length,
			expanded: !row.collapsed,
			node
		});
	} else if (row.kind === "item") {
		const parent = row.parentId ?? row.sectionId;
		const index = counts.get(parent) ?? 0;
		counts.set(parent, index + 1);
		const node = {
			id: row.id,
			data: row.id,
			children: []
		};
		out.push({
			id: row.id,
			data: row.id,
			parentId: parent,
			depth: row.depth,
			index,
			childCount: row.item.children?.length ?? 0,
			expanded: row.expanded,
			node
		});
	}
	return out;
}
/** The NavMove a tree projection names. */
function moveFor(ids, p, firstSection) {
	if (p.target === null) return firstSection ? {
		ids,
		target: firstSection,
		position: "before"
	} : null;
	return {
		ids,
		target: p.target,
		position: p.position
	};
}
/** What the drop mark draws for one drag state (a string so the selector compares by value), or null. */
function lineKey(state, rows, project) {
	const { source, over, pointer, origin } = state;
	if (state.phase !== "dragging" || !source || !over || !pointer || !origin) return null;
	const p = project({
		source,
		over,
		pointer,
		origin
	});
	if (!p) return null;
	if (over.position === "inside" && p.parentId === over.id) return `${over.id}\u0000inside\u0000${p.depth}`;
	const anchor = p.after >= 0 ? rows[p.after] : rows[0];
	return anchor ? `${anchor.id}\u0000${p.after >= 0 ? "bottom" : "top"}\u0000${p.depth}` : null;
}
/** Same row data: every field compared by identity (items and sections keep theirs while the nav is unchanged). */
function sameRow(a, b) {
	if (a === b) return true;
	const ka = Object.keys(a);
	if (ka.length !== Object.keys(b).length) return false;
	const ra = a;
	const rb = b;
	return ka.every((k) => ra[k] === rb[k]);
}
/**
* The per-row memo test (S124): a row re-renders when its data, position or
* drop line changed, when its own answer to a tree-wide value changed (active,
* renaming, highlight, nesting), or when the host passed new props (`epoch`).
*/
function sameShell(a, b) {
	if (a.index !== b.index || a.tree.epoch !== b.tree.epoch || !sameRow(a.row, b.row)) return false;
	if ((a.line?.depth ?? -1) !== (b.line?.depth ?? -1) || a.line?.edge !== b.line?.edge) return false;
	const id = a.row.id;
	const sectionOf = (row) => row.kind === "section" ? row.id : row.sectionId;
	const t = a.tree;
	const u = b.tree;
	return t.activeId === id === (u.activeId === id) && t.renaming === id === (u.renaming === id) && t.ranges.get(id) === u.ranges.get(id) && t.filtering === u.filtering && t.draggable === u.draggable && t.insideBand === u.insideBand && t.indent === u.indent && t.nestedSections.has(sectionOf(a.row)) === u.nestedSections.has(sectionOf(b.row));
}
function RowShellView({ row, index, tree, line }) {
	const { props, indent } = tree;
	const { messages, announce } = useSidebarContext();
	const isItem = row.kind === "item";
	const isSection = row.kind === "section";
	const sortable = (isItem || isSection) && tree.draggable && !(isItem && row.item.disabled);
	const { ref, isDragging } = useSortable({
		id: row.id,
		container: tree.container,
		index,
		data: row.id,
		disabled: !sortable,
		dropDisabled: !(isItem || isSection) || !tree.draggable,
		axis: "y",
		insideBand: isItem && tree.insideBand > 0 ? tree.insideBand : void 0,
		accept: (source) => !tree.refuses(row.id, source.ids)
	});
	const active = isItem && row.id === tree.activeId;
	const expanded = isItem ? row.expanded : isSection ? !row.collapsed : false;
	const hasKids = isItem ? row.hasChildren : isSection;
	const badge = isItem ? row.hasChildren && !row.expanded ? rollupItem(row.item) : row.item.badge : isSection && row.collapsed ? rollupSection(row.section) : void 0;
	const sectionId = row.kind === "section" ? row.id : row.sectionId;
	const actions = isItem ? props.itemActions?.(row.item) ?? [] : isSection ? props.sectionActions?.(row.section) ?? [] : [];
	const renderLink = props.renderLink ?? defaultLink;
	const state = {
		active,
		expanded,
		hasChildren: hasKids,
		nested: tree.nestedSections.has(sectionId),
		badge,
		ranges: tree.ranges.get(row.id) ?? [],
		filtering: tree.filtering,
		isDragging,
		renaming: tree.renaming === row.id,
		indent,
		actions,
		toggle: () => tree.toggleRow(row),
		startRename: () => props.onRename && isItem ? tree.setRenaming(row.id) : void 0,
		commitRename: (label) => {
			tree.setRenaming(null);
			const next = label.trim();
			if (isItem && next !== "" && next !== row.item.label && props.onRename) {
				props.onRename(row.item, next);
				announce(messages.renamed(row.item.label, next));
			}
		},
		cancelRename: () => tree.setRenaming(null),
		link: ({ className, children }) => isItem && row.item.href !== void 0 ? renderLink({
			href: row.item.href,
			className,
			children,
			tabIndex: -1,
			[NAV_LINK_ATTR]: "",
			...row.item.external ? {
				target: "_blank",
				rel: "noreferrer noopener"
			} : {},
			...active ? { "aria-current": "page" } : {},
			onClick: (event) => {
				if (row.item.disabled) {
					event.preventDefault();
					return;
				}
				props.onNavigate?.(row.item, event);
			}
		}) : children
	};
	const label = isItem ? row.item.label : isSection ? row.section.label : row.kind === "more" ? row.showingAll ? messages.showLess : messages.showMore(row.hidden) : row.kind === "loading" ? messages.loading : row.kind === "error" ? `${row.text || messages.loadFailed}, ${messages.retry}` : row.action ? `${row.text}, ${row.action}` : row.text;
	const level = row.depth + 1;
	const inert = row.kind === "loading" || row.kind === "empty" && !row.action || isItem && row.item.disabled === true;
	return /* @__PURE__ */ jsxs("div", {
		ref,
		role: "treeitem",
		tabIndex: -1,
		"aria-level": level,
		"aria-setsize": isItem ? row.siblings : void 0,
		"aria-posinset": isItem ? row.index + 1 : void 0,
		"aria-expanded": hasKids ? expanded : void 0,
		"aria-current": active ? "page" : void 0,
		"aria-disabled": inert ? true : void 0,
		"aria-busy": row.kind === "loading" ? true : void 0,
		"aria-label": row.kind === "loading" || row.kind === "error" || row.kind === "empty" && row.action ? label : void 0,
		[ROVING_ITEM_ATTR]: "",
		[ROVING_LABEL_ATTR]: label,
		[NAV_INDEX_ATTR]: index,
		"data-nav-row": row.kind,
		"data-nav-id": row.id,
		"data-depth": row.depth,
		"data-active": active ? "" : void 0,
		"data-dragging": isDragging ? "" : void 0,
		"data-nav-drop": line ? line.edge === "inside" ? "inside" : line.edge === "top" ? "before" : "after" : void 0,
		onClick: (event) => {
			const target = event.target instanceof Element ? event.target : null;
			if (target?.closest(`[data-nav-toggle]`)) {
				tree.toggleRow(row);
				return;
			}
			if (isChildPress(event) || target?.closest(`[data-nav-control],[data-nav-link]`)) return;
			tree.activate(row, event.currentTarget, event);
		},
		onKeyDown: (event) => {
			if (event.key !== "Enter" || event.defaultPrevented || event.target !== event.currentTarget) return;
			event.preventDefault();
			tree.activate(row, event.currentTarget, event.nativeEvent);
		},
		onDoubleClick: (event) => {
			if (isChildPress(event) || event.target instanceof Element && event.target.closest(`[data-nav-control]`)) return;
			state.startRename();
		},
		className: "relative outline-none",
		children: [props.renderRow(row, state), line?.edge === "inside" ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-nav-drop-into": "",
			className: "pointer-events-none absolute inset-0 rounded-[var(--sb-radius,6px)]"
		}) : line ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": "true",
			"data-nav-drop-line": "",
			className: "pointer-events-none absolute end-1 z-20 h-0.5 rounded-full",
			style: {
				insetInlineStart: 6 + line.depth * indent,
				[line.edge === "top" ? "top" : "bottom"]: -1
			}
		}) : null]
	});
}
/** The nearest scrolling ancestor of `el` (the sidebar's scroll body, else any overflow container), or null for the page. */
function scrollParent(el) {
	const marked = el.closest("[data-sidebar-scroll]");
	if (marked) return marked;
	for (let node = el.parentElement; node; node = node.parentElement) {
		const overflow = getComputedStyle(node).overflowY;
		if (overflow === "auto" || overflow === "scroll") return node;
	}
	return null;
}
/** `--sb-row-h` of `el` in px (the density token), or the compact fallback. */
function baseRowHeight(el) {
	if (!el || typeof getComputedStyle !== "function") return FALLBACK_ROW_PX;
	const value = Number.parseFloat(getComputedStyle(el).getPropertyValue("--sb-row-h"));
	return Number.isFinite(value) && value > 0 ? value : FALLBACK_ROW_PX;
}
/** The default virtual row height: the density's row, plus the gap above a section header. */
function defaultRowHeight(row, base) {
	return row.kind === "section" ? base + 8 : base;
}
function TreeBody({ tree, rows, flat, project, label, virtual, onKeyDownCapture }) {
	const dnd = useDnd();
	const key = useDndSelector(dnd, (s) => lineKey(s, flat, project));
	const [lineRow, edge, depth] = key ? key.split("\0") : [];
	const rovingRef = useRef(null);
	const [viewport, setViewport] = useState(null);
	const [base, setBase] = useState(FALLBACK_ROW_PX);
	const heightOf = tree.props.rowHeight ?? defaultRowHeight;
	const offsets = useMemo(() => virtual ? rowOffsets(rows.length, (i) => {
		const row = rows[i];
		return row ? heightOf(row, base) : base;
	}) : null, [
		virtual,
		rows,
		heightOf,
		base
	]);
	const win = offsets && viewport ? virtualWindow(offsets, viewport.top, viewport.height, 8) : offsets ? virtualWindow(offsets, 0, 800, 8) : null;
	useLayoutEffect(() => {
		const el = rovingRef.current;
		if (!virtual || !el) return void 0;
		setBase(baseRowHeight(el));
		const scroller = scrollParent(el);
		const measure = () => {
			const listTop = scroller ? el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop : el.getBoundingClientRect().top + window.scrollY;
			const top = (scroller ? scroller.scrollTop : window.scrollY) - listTop;
			const height = scroller ? scroller.clientHeight : window.innerHeight;
			setViewport((v) => v && v.top === top && v.height === height ? v : {
				top,
				height
			});
		};
		measure();
		const target = scroller ?? window;
		target.addEventListener("scroll", measure, { passive: true });
		const ro = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
		if (scroller) ro?.observe(scroller);
		return () => {
			target.removeEventListener("scroll", measure);
			ro?.disconnect();
		};
	}, [virtual]);
	const rowsRef = useRef(rows);
	rowsRef.current = rows;
	const offsetsRef = useRef(offsets);
	offsetsRef.current = offsets;
	const { ref } = useRoving({
		orientation: "vertical",
		typeahead: true,
		source: {
			count: () => rowsRef.current.length,
			elementAt: (i) => rovingRef.current?.querySelector(`[data-nav-index="${i}"]`) ?? null,
			mounted: () => mountedRows(rovingRef.current),
			indexOf: (el) => Number(el.closest(`[data-nav-index]`)?.getAttribute("data-nav-index") ?? -1),
			labelAt: (i) => rovingRef.current?.querySelector(`[data-nav-index="${i}"]`)?.getAttribute(ROVING_LABEL_ATTR) ?? rowLabel(rowsRef.current[i]),
			isDisabled: (i) => {
				const row = rowsRef.current[i];
				return row === void 0 || row.kind === "loading" || row.kind === "empty" && !row.action || row.kind === "item" && row.item.disabled === true;
			},
			idAt: (i) => rowsRef.current[i]?.id,
			indexOfId: (id) => rowsRef.current.findIndex((r) => r.id === id),
			reveal: (i) => {
				const el = rovingRef.current;
				const offs = offsetsRef.current;
				if (!el || !offs) return;
				const scroller = scrollParent(el);
				if (!scroller) return;
				const listTop = el.getBoundingClientRect().top - scroller.getBoundingClientRect().top + scroller.scrollTop;
				const to = scrollToRow(offs, i, scroller.scrollTop - listTop, scroller.clientHeight);
				if (to !== null) scroller.scrollTop = to + listTop;
			}
		}
	});
	const RowShell = useMemo(() => memo(function NavRowShell(p) {
		return /* @__PURE__ */ jsx(RowShellView, { ...p });
	}, sameShell), []);
	const start = win?.start ?? 0;
	const shown = win ? rows.slice(win.start, win.end) : rows;
	return /* @__PURE__ */ jsxs("div", {
		ref: (el) => {
			rovingRef.current = el;
			ref(el);
		},
		role: "tree",
		"aria-label": label,
		[KEYBOARD_OWNS_ATTR]: "Enter",
		"data-nav-tree": "",
		"data-nav-virtual": virtual ? "" : void 0,
		"data-dnd-a11y": "menu",
		onKeyDownCapture,
		className: tree.props.className,
		children: [
			win && win.before > 0 ? /* @__PURE__ */ jsx("div", {
				"aria-hidden": "true",
				"data-nav-spacer": "before",
				style: { height: win.before }
			}) : null,
			shown.map((row, i) => /* @__PURE__ */ jsx(RowShell, {
				row,
				index: start + i,
				tree,
				line: row.id === lineRow ? {
					depth: Number(depth),
					edge: edge === "top" || edge === "inside" ? edge : "bottom"
				} : null
			}, row.id)),
			win && win.after > 0 ? /* @__PURE__ */ jsx("div", {
				"aria-hidden": "true",
				"data-nav-spacer": "after",
				style: { height: win.after }
			}) : null
		]
	});
}
/** The rendered rows of the tree element (its direct children carrying a row index) with their absolute indexes. */
function mountedRows(el) {
	if (!el) return [];
	return [...el.querySelectorAll(`:scope > [${NAV_INDEX_ATTR}]`)].map((row) => [Number(row.getAttribute(NAV_INDEX_ATTR)), row]);
}
/** A row's text for typeahead when it is not mounted. */
function rowLabel(row) {
	if (!row) return "";
	return row.kind === "item" ? row.item.label : row.kind === "section" ? row.section.label : "";
}
/** The rows `NavTree` renders for `nav` and the current state (exported for custom renderers and tests). */
function useNavRows(nav, predicate) {
	const { query } = useSidebarContext();
	const expanded = useSidebarSelector((s) => s.expanded);
	const collapsedSections = useSidebarSelector((s) => s.collapsedSections);
	const showAll = useSidebarSelector((s) => s.showAll);
	const hiddenSections = useSidebarSelector((s) => s.hiddenSections);
	const recents = useSidebarSelector((s) => s.recents);
	return useMemo(() => {
		const filter = {
			query,
			predicate
		};
		const filtering = !isEmptyFilter(filter);
		const result = filterNav(nav, filter);
		return {
			rows: flattenNav(result.sections, {
				isExpanded: (id) => filtering ? result.open.has(id) || expanded.includes(id) : expanded.includes(id),
				isSectionCollapsed: (id) => !filtering && collapsedSections.includes(id),
				isShowingAll: (id) => showAll.includes(id),
				isSectionHidden: (id) => hiddenSections.includes(id),
				recents
			}),
			ranges: result.ranges,
			filtering,
			count: result.count
		};
	}, [
		nav,
		query,
		predicate,
		expanded,
		collapsedSections,
		showAll,
		hiddenSections,
		recents
	]);
}
/** The headless nav tree; see the file header. */
function NavTree(props) {
	const { store, location, label: providerLabel, query, renaming, setRenaming, messages, announce } = useSidebarContext();
	const indent = props.indent ?? 14;
	const container = "sidebar-nav";
	const { rows, ranges, filtering } = useNavRows(props.nav, props.predicate);
	const matched = useMemo(() => props.activeId !== void 0 ? null : matchActive(props.nav, location), [
		props.activeId,
		props.nav,
		location
	]);
	const activeId = props.activeId !== void 0 ? props.activeId : matched?.id ?? null;
	const flat = useMemo(() => treeRows(rows), [rows]);
	const draggable = props.onNavChange !== void 0 && !filtering;
	const threshold = props.virtualize === void 0 ? 300 : props.virtualize;
	const virtual = threshold === true || typeof threshold === "number" && rows.length > threshold;
	const nestedSections = useMemo(() => new Set(props.nav.filter((s) => s.items.some((i) => (i.children?.length ?? 0) > 0 || i.lazy)).map((s) => s.id)), [props.nav]);
	const latest = useRef({
		props,
		rows,
		flat
	});
	latest.current = {
		props,
		rows,
		flat
	};
	const applied = useRef(null);
	useEffect(() => {
		if (!matched) return;
		const key = `${matched.id}/${matched.sectionId}/${matched.ancestors.join("/")}`;
		if (applied.current === key) return;
		applied.current = key;
		if (matched.ancestors.length > 0) store.dispatch({
			type: "expand-many",
			ids: matched.ancestors
		});
		if (store.getState().collapsedSections.includes(matched.sectionId)) store.dispatch({
			type: "toggle-section",
			id: matched.sectionId,
			open: true
		});
		store.dispatch({
			type: "visit",
			id: matched.id
		});
	}, [matched, store]);
	const scrolled = useRef(null);
	useEffect(() => {
		if (!activeId || scrolled.current === activeId || typeof document === "undefined") return;
		const el = document.querySelector(`[data-nav-tree] [data-nav-id="${attrValue(activeId)}"]`);
		if (el instanceof HTMLElement) {
			scrollIntoOwnScroller(el);
			scrolled.current = activeId;
		}
	}, [activeId, rows]);
	const toggleRow = useCallback((row) => {
		if (row.kind === "section") store.dispatch({
			type: "toggle-section",
			id: row.id
		});
		else if (row.kind === "more") store.dispatch({
			type: "toggle-show-all",
			id: row.sectionId
		});
		else if (row.kind === "item" && row.hasChildren) {
			const opening = !row.expanded;
			store.dispatch({
				type: "toggle-node",
				id: row.id,
				open: opening
			});
			if (opening && row.item.lazy && (row.item.children?.length ?? 0) === 0) latest.current.props.onLoadChildren?.(row.item);
		}
	}, [store]);
	const activate = useCallback((row, el, event) => {
		const section = row.kind === "error" || row.kind === "empty" ? latest.current.props.nav.find((s) => s.id === row.sectionId) : void 0;
		if (row.kind === "error") {
			if (section) latest.current.props.onRetry?.(section);
			return;
		}
		if (row.kind === "empty") {
			if (section && row.action) latest.current.props.onEmptyAction?.(section);
			return;
		}
		if (row.kind === "loading") return;
		if (row.kind === "item") {
			if (row.item.disabled) return;
			const link = el.querySelector(`[${NAV_LINK_ATTR}]`);
			if (link) {
				if ("nativeEvent" in event) link.dispatchEvent(new globalThis.MouseEvent("click", {
					bubbles: true,
					cancelable: true,
					metaKey: event.metaKey,
					ctrlKey: event.ctrlKey,
					shiftKey: event.shiftKey,
					altKey: event.altKey,
					button: event.button
				}));
				else link.click();
			} else {
				if (row.hasChildren) toggleRow(row);
				latest.current.props.onNavigate?.(row.item, event);
			}
		} else toggleRow(row);
	}, [toggleRow]);
	const refuses = useCallback((id, ids) => {
		const byId = new Map(latest.current.flat.map((r) => [r.id, r]));
		let parent = byId.get(id)?.parentId ?? null;
		while (parent !== null) {
			if (ids.includes(parent)) return true;
			parent = byId.get(parent)?.parentId ?? null;
		}
		return false;
	}, []);
	/** The projection, refused (null) when the core drop rules would not accept the move. */
	const project = useCallback((input) => {
		const { flat: f, props: p } = latest.current;
		const resolve = (over) => {
			const proj = projectTreeDrop({
				rows: f,
				ids: input.source.ids,
				over,
				offsetX: input.pointer.x - input.origin.x,
				indent
			});
			if (!proj) return null;
			const move = moveFor(input.source.ids, proj, p.nav[0]?.id);
			return move && canDropAt(p.nav, move, p.rules) ? proj : null;
		};
		const proj = resolve(input.over);
		if (proj || input.over.position !== "inside") return proj;
		const { rect } = input.over;
		return resolve({
			...input.over,
			position: input.pointer.y < rect.top + rect.height / 2 ? "before" : "after"
		});
	}, [indent]);
	const onMove = useCallback((op) => {
		const { props: p } = latest.current;
		if (op.to.target === null) return;
		const move = {
			ids: op.ids,
			target: op.to.target,
			position: op.to.position
		};
		const next = moveNavItems(p.nav, move, p.rules);
		if (next !== p.nav) p.onNavChange?.(next, move);
	}, []);
	const onKeyDownCapture = (event) => {
		if (renaming !== null || !(event.target instanceof HTMLElement)) return;
		const el = event.target.closest("[data-nav-id]");
		if (!el || el !== event.target) return;
		const row = rows.find((r) => r.id === el.getAttribute("data-nav-id"));
		if (!row) return;
		const tree = event.currentTarget;
		const focusId = (id) => {
			if (!id) return;
			tree.querySelector(`[data-nav-id="${attrValue(id)}"]`)?.focus();
		};
		const at = rows.indexOf(row);
		const key = getComputedStyle(tree).direction === "rtl" && (event.key === "ArrowLeft" || event.key === "ArrowRight") ? event.key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft" : event.key;
		const handled = () => {
			event.preventDefault();
			event.stopPropagation();
		};
		const expandable = row.kind === "section" || row.kind === "item" && row.hasChildren;
		const isOpen = row.kind === "section" ? !row.collapsed : row.kind === "item" ? row.expanded : false;
		if (event.altKey && (key === "ArrowUp" || key === "ArrowDown") && props.onNavChange && (row.kind === "item" || row.kind === "section")) {
			handled();
			const move = siblingMove(props.nav, row.id, key === "ArrowUp" ? "up" : "down");
			if (move) {
				const next = moveNavItems(props.nav, move, props.rules);
				onMove({
					ids: move.ids,
					from: {
						container,
						index: at
					},
					to: {
						container,
						target: move.target,
						position: move.position
					},
					operation: "move"
				});
				const landed = next === props.nav ? null : row.kind === "section" ? {
					index: next.findIndex((s) => s.id === row.id),
					of: next.length
				} : placeOf(next, row.id);
				if (landed) announce(messages.moved(rowLabel(row), landed.index + 1, landed.of));
			}
			requestAnimationFrame(() => focusId(row.id));
			return;
		}
		if (event.altKey || event.ctrlKey || event.metaKey) return;
		if (key === "ArrowRight") {
			handled();
			if (expandable && !isOpen) toggleRow(row);
			else if (expandable) focusId(rows[at + 1]?.id);
		} else if (key === "ArrowLeft") {
			handled();
			if (expandable && isOpen) toggleRow(row);
			else if (row.kind === "item") focusId(row.parentId ?? row.sectionId);
		} else if (key === "F2" && row.kind === "item" && props.onRename) {
			handled();
			setRenaming(row.id);
		} else if (key === "*" && row.kind === "item") {
			handled();
			const siblings = rows.filter((r) => r.kind === "item" && r.parentId === row.parentId && r.sectionId === row.sectionId && r.hasChildren && !r.expanded);
			store.dispatch({
				type: "expand-many",
				ids: siblings.map((r) => r.id)
			});
		} else if (key === "F10" && event.shiftKey || key === "ContextMenu") {
			handled();
			const trigger = el.querySelector(`[data-nav-menu-trigger]`) ?? el;
			const box = el.getBoundingClientRect();
			trigger.dispatchEvent(new globalThis.MouseEvent("contextmenu", {
				bubbles: true,
				cancelable: true,
				clientX: box.left + 24,
				clientY: box.bottom - 4
			}));
		}
	};
	const tree = {
		props,
		container,
		indent,
		activeId,
		ranges,
		filtering,
		renaming,
		nestedSections,
		draggable,
		insideBand: props.insideBand === true ? NAV_INSIDE_BAND : typeof props.insideBand === "number" ? Math.min(.5, Math.max(0, props.insideBand)) : 0,
		refuses,
		toggleRow,
		setRenaming,
		activate,
		epoch: props
	};
	return /* @__PURE__ */ jsxs(DndProvider, {
		a11y: { policy: "menu" },
		presentation: {
			indicator: "none",
			previewOffset: NAV_PREVIEW_OFFSET
		},
		autoScroll: NAV_AUTO_SCROLL,
		project: (op, input) => {
			const p = project(input);
			return p ? withTreeDestination(op, p) : null;
		},
		onMove,
		children: [/* @__PURE__ */ jsx(TreeBody, {
			tree,
			rows,
			flat,
			project,
			label: props.label ?? providerLabel,
			virtual,
			onKeyDownCapture
		}), filtering && rows.length === 0 ? /* @__PURE__ */ jsx("p", {
			"data-nav-no-results": "",
			className: "px-3 py-2 text-[12px] text-muted-foreground",
			children: messages.noResults(query)
		}) : null]
	});
}
/** Where item `id` sits among its siblings in `nav` (0-based) and how many there are. */
function placeOf(nav, id) {
	const at = locate(nav, id);
	if (!at) return null;
	const section = nav.find((s) => s.id === at.sectionId);
	const siblings = at.parentId === null ? section?.items : findChildren(nav, at.parentId);
	return {
		index: at.index,
		of: siblings?.length ?? 0
	};
}
function findChildren(nav, id) {
	let found;
	const walk = (items) => {
		for (const item of items) {
			if (found) return;
			if (item.id === id) found = item.children ?? [];
			else if (item.children) walk(item.children);
		}
	};
	for (const s of nav) walk(s.items);
	return found;
}
//#endregion
export { NAV_CONTROL_ATTR, NAV_INDENT_PX, NAV_INDEX_ATTR, NAV_INSIDE_BAND, NAV_LINK_ATTR, NAV_MENU_TRIGGER_ATTR, NAV_TOGGLE_ATTR, NavTree, SECTION_GAP_PX, VIRTUALIZE_THRESHOLD, VIRTUAL_OVERSCAN, useNavRows };
