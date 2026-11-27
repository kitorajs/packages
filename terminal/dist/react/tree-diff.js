"use client";
import { scrollTopForRow } from "../core/virtual.js";
import { flattenTreeDiff, formatTreeDiffValue, jsonTreeParser, treeDiff, treeDiffAncestorIds, treeDiffChangeTargets, treeDiffContainerIds } from "../core/tree-diff.js";
import { useVirtualRows } from "./use-virtual-rows.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { listIndex, listMove } from "@kitora/keyboard/roving";
//#region src/react/tree-diff.tsx
const ZERO_COUNTS = {
	added: 0,
	removed: 0,
	changed: 0,
	moved: 0
};
function parseSides(input, parser) {
	if ("oldValue" in input) return {
		old: input.oldValue,
		next: input.newValue
	};
	let old;
	try {
		old = parser.parse(input.oldText);
	} catch (e) {
		return { error: `old: ${e instanceof Error ? e.message : String(e)}` };
	}
	try {
		return {
			old,
			next: parser.parse(input.newText)
		};
	} catch (e) {
		return { error: `new: ${e instanceof Error ? e.message : String(e)}` };
	}
}
/** Structural diff of two documents plus the view state of an expandable tree. */
function useTreeDiff(options) {
	const parser = options.parser ?? jsonTreeParser;
	const { arrayKey, detectMoves, onExpandedChange, onOnlyChangesChange } = options;
	const oldSrc = "oldValue" in options ? options.oldValue : options.oldText;
	const newSrc = "oldValue" in options ? options.newValue : options.newText;
	const isText = !("oldValue" in options);
	const parsed = useMemo(() => parseSides(isText && typeof oldSrc === "string" && typeof newSrc === "string" ? {
		oldText: oldSrc,
		newText: newSrc
	} : {
		oldValue: oldSrc,
		newValue: newSrc
	}, parser), [
		oldSrc,
		newSrc,
		isText,
		parser
	]);
	const root = useMemo(() => "error" in parsed ? null : treeDiff(parsed.old, parsed.next, {
		arrayKey,
		detectMoves
	}), [
		parsed,
		arrayKey,
		detectMoves
	]);
	const error = "error" in parsed ? parsed.error : null;
	const dirtyIds = useMemo(() => root ? treeDiffContainerIds(root, true) : [], [root]);
	const [expandedState, setExpandedState] = useState(options.defaultExpanded ?? null);
	const dirtyExpanded = useMemo(() => new Set(dirtyIds), [dirtyIds]);
	const expanded = options.expanded ?? expandedState ?? dirtyExpanded;
	const setExpanded = useCallback((next) => {
		setExpandedState(next);
		onExpandedChange?.(next);
	}, [onExpandedChange]);
	const [onlyState, setOnlyState] = useState(options.defaultOnlyChanges ?? false);
	const onlyChanges = options.onlyChanges ?? onlyState;
	const setOnlyChanges = useCallback((value) => {
		setOnlyState(value);
		onOnlyChangesChange?.(value);
	}, [onOnlyChangesChange]);
	const rows = useMemo(() => root ? flattenTreeDiff(root, {
		expanded,
		onlyChanges
	}) : [], [
		root,
		expanded,
		onlyChanges
	]);
	const changeIds = useMemo(() => root ? treeDiffChangeTargets(root).map((n) => n.id) : [], [root]);
	const [activeId, setActiveId] = useState(null);
	const changeIndex = activeId === null ? -1 : changeIds.indexOf(activeId);
	const toggle = useCallback((id) => {
		const next = new Set(expanded);
		if (next.has(id)) next.delete(id);
		else next.add(id);
		setExpanded(next);
	}, [expanded, setExpanded]);
	const goTo = useCallback((step) => {
		if (!root || changeIds.length === 0) return;
		let at;
		if (changeIndex >= 0) at = (changeIndex + step + changeIds.length) % changeIds.length;
		else {
			const order = activeId === null ? -1 : rows.findIndex((r) => r.node.id === activeId);
			const after = rows.slice(order + 1).find((r) => changeIds.includes(r.node.id));
			at = step === 1 ? after ? changeIds.indexOf(after.node.id) : 0 : changeIds.length - 1;
		}
		const id = changeIds[at];
		const ancestors = treeDiffAncestorIds(root, id);
		if (ancestors.some((a) => !expanded.has(a))) setExpanded(/* @__PURE__ */ new Set([...expanded, ...ancestors]));
		setActiveId(id);
	}, [
		root,
		changeIds,
		changeIndex,
		activeId,
		rows,
		expanded,
		setExpanded
	]);
	return {
		root,
		error,
		rows,
		counts: root?.counts ?? ZERO_COUNTS,
		expanded,
		toggle,
		expandAll: useCallback(() => setExpanded(new Set(root ? treeDiffContainerIds(root) : [])), [root, setExpanded]),
		collapseAll: useCallback(() => setExpanded(/* @__PURE__ */ new Set()), [setExpanded]),
		onlyChanges,
		setOnlyChanges,
		changeIds,
		activeId,
		setActiveId,
		changeIndex,
		next: useCallback(() => goTo(1), [goTo]),
		prev: useCallback(() => goTo(-1), [goTo])
	};
}
const TreeDiffContext = /* @__PURE__ */ createContext(null);
/** The state of the enclosing `TreeDiffView.Root`. */
function useTreeDiffContext() {
	const ctx = useContext(TreeDiffContext);
	if (!ctx) throw new Error("TreeDiffView parts must sit inside <TreeDiffView.Root>");
	return ctx;
}
/** Root of the headless tree diff: provides the `useTreeDiff` state to the parts. */
function Root({ diff, children, ...rest }) {
	return /* @__PURE__ */ jsx(TreeDiffContext.Provider, {
		value: diff,
		children: /* @__PURE__ */ jsx("div", {
			role: "region",
			"aria-label": "Tree diff",
			"data-only-changes": diff.onlyChanges ? "" : void 0,
			...rest,
			children
		})
	});
}
/** Fixed row height default, px. */
const TREE_DIFF_ROW_HEIGHT = 22;
/** Rows PageUp / PageDown jump in the tree. */
const TREE_DIFF_PAGE_SIZE = 10;
/**
* The virtualised tree. Keys: ↑/↓ move (Home / End and PageUp / PageDown too, via `@kitora/keyboard/roving`), ←/→ collapse/expand, Enter toggles, n / p (or j / k) jump to
* the next / previous change. The active row scrolls into view.
*/
function List({ rowHeight = 22, children, empty, onKeyDown, onClick, ...rest }) {
	const { rows, activeId, setActiveId, toggle, next, prev } = useTreeDiffContext();
	const v = useVirtualRows({
		count: rows.length,
		rowHeight
	});
	const activeIndex = activeId === null ? -1 : rows.findIndex((r) => r.node.id === activeId);
	const { element } = v;
	useEffect(() => {
		if (!element || activeIndex < 0) return;
		const top = scrollTopForRow(activeIndex, rowHeight, element.scrollTop, element.clientHeight);
		if (top !== void 0) element.scrollTop = top;
	}, [
		element,
		activeIndex,
		rowHeight
	]);
	const onKey = (e) => {
		onKeyDown?.(e);
		if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
		const row = activeIndex >= 0 ? rows[activeIndex] : void 0;
		const move = (to) => {
			const target = rows[Math.max(0, Math.min(rows.length - 1, to))];
			if (target) setActiveId(target.node.id);
		};
		const nav = listMove(e);
		if (nav) {
			const to = listIndex(nav, activeIndex, {
				count: rows.length,
				pageSize: TREE_DIFF_PAGE_SIZE
			});
			if (to !== null) move(to);
			e.preventDefault();
			return;
		}
		let handled = true;
		switch (e.key) {
			case "ArrowRight":
				if (row?.expandable && !row.expanded) toggle(row.node.id);
				else move(activeIndex + 1);
				break;
			case "ArrowLeft":
				if (row?.expanded) toggle(row.node.id);
				else if (row && row.depth > 0) {
					const parent = rows.slice(0, activeIndex).findLast((r) => r.depth === row.depth - 1);
					if (parent) setActiveId(parent.node.id);
				}
				break;
			case "Enter":
			case " ":
				if (row?.expandable) toggle(row.node.id);
				break;
			case "n":
			case "j":
				next();
				break;
			case "p":
			case "k":
				prev();
				break;
			default: handled = false;
		}
		if (handled) e.preventDefault();
	};
	const onRowClick = (e) => {
		onClick?.(e);
		const rowEl = e.target instanceof Element ? e.target.closest(`[${TREE_ROW_ATTR}]`) : null;
		const id = rowEl && e.currentTarget.contains(rowEl) ? rowEl.getAttribute(TREE_ROW_ATTR) : null;
		if (id !== null) setActiveId(id);
	};
	const visible = [];
	for (let i = v.start; i < v.end; i++) visible.push(children(rows[i], i));
	return /* @__PURE__ */ jsxs("div", {
		ref: v.ref,
		role: "tree",
		"aria-label": "Changes",
		"aria-activedescendant": activeIndex >= 0 ? treeRowDomId(rows[activeIndex].node.id) : void 0,
		tabIndex: 0,
		onKeyDown: onKey,
		onClick: onRowClick,
		"data-tree-diff-part": "list",
		...rest,
		children: [rows.length === 0 ? empty : null, /* @__PURE__ */ jsx("div", {
			style: {
				height: v.totalHeight,
				position: "relative",
				minWidth: "100%"
			},
			children: /* @__PURE__ */ jsx("div", {
				role: "presentation",
				style: {
					position: "absolute",
					top: v.offsetTop,
					left: 0,
					right: 0,
					minWidth: "100%"
				},
				children: visible
			})
		})]
	});
}
/** DOM id of a row, derived from the node id so `aria-activedescendant` can point at it. */
function treeRowDomId(nodeId) {
	return `tdr-${nodeId.replace(/[^\w-]/g, (c) => `_${c.charCodeAt(0).toString(16)}`)}`;
}
/** Marks a row element with its node id; the list reads it to activate the clicked row. */
const TREE_ROW_ATTR = "data-tree-diff-row";
/** One tree row: `data-status`, `data-active`, `data-depth`, aria level/expanded; a click activates it (handled by the list). */
function Row({ row, index, rowHeight = 22, children, style, ...rest }) {
	const { activeId } = useTreeDiffContext();
	const active = activeId === row.node.id;
	return /* @__PURE__ */ jsx("div", {
		id: treeRowDomId(row.node.id),
		role: "treeitem",
		"aria-level": row.depth + 1,
		"aria-expanded": row.expandable ? row.expanded : void 0,
		"aria-selected": active,
		"aria-posinset": index + 1,
		"data-status": row.node.status,
		"data-moved": row.node.moved ? "" : void 0,
		"data-kind": row.node.kind,
		"data-depth": row.depth,
		"data-active": active ? "" : void 0,
		[TREE_ROW_ATTR]: row.node.id,
		style: {
			height: rowHeight,
			...style
		},
		...rest,
		children
	});
}
/** The expand/collapse button of a container row; renders an inert placeholder for leaves (keeps alignment). */
function Toggle({ row, children, ...rest }) {
	const { toggle } = useTreeDiffContext();
	if (!row.expandable) return /* @__PURE__ */ jsx("span", {
		"aria-hidden": true,
		"data-tree-diff-part": "toggle",
		"data-leaf": "",
		className: rest.className
	});
	return /* @__PURE__ */ jsx("button", {
		type: "button",
		tabIndex: -1,
		"aria-label": row.expanded ? "Collapse" : "Expand",
		"data-tree-diff-part": "toggle",
		"data-expanded": row.expanded ? "" : void 0,
		onClick: (e) => {
			e.stopPropagation();
			toggle(row.node.id);
		},
		...rest,
		children: typeof children === "function" ? children(row.expanded) : children ?? (row.expanded ? "▾" : "▸")
	});
}
/** A row's key: the property name, or the array index (marked with `data-index`). */
function Key({ row, ...rest }) {
	return /* @__PURE__ */ jsx("span", {
		"data-tree-diff-part": "key",
		"data-index": typeof row.node.key === "number" ? "" : void 0,
		...rest,
		children: String(row.node.key)
	});
}
/** A value preview with `data-side`; a changed row renders two of these, old → new. */
function ValueCell({ row, side = "auto", format, ...rest }) {
	const node = row.node;
	const which = side === "auto" ? node.status === "removed" ? "old" : "new" : side;
	const value = which === "old" ? node.oldValue : node.newValue;
	return /* @__PURE__ */ jsx("span", {
		"data-tree-diff-part": "value",
		"data-side": which,
		"data-status": node.status,
		...rest,
		children: format ? format(value, row) : formatTreeDiffValue(value)
	});
}
/** The whole tree's change counts in a polite live region, rendered through a function child. */
function Counts({ children, ...rest }) {
	const { counts } = useTreeDiffContext();
	return /* @__PURE__ */ jsx("div", {
		"data-tree-diff-part": "counts",
		"aria-live": "polite",
		...rest,
		children: children(counts)
	});
}
/** Headless tree diff parts. Compose them inside `TreeDiffView.Root diff={useTreeDiff(…)}`. */
const TreeDiffView = {
	Root,
	List,
	Row,
	Toggle,
	Key,
	Value: ValueCell,
	Counts
};
//#endregion
export { TREE_DIFF_ROW_HEIGHT, TreeDiffView, treeRowDomId, useTreeDiff, useTreeDiffContext };
