"use client";
import { KEYBOARD_MODE_ATTR, KEYBOARD_STEP_ATTR } from "../dom/env.js";
import { stackedPreview } from "../dom/stacked-preview.js";
import { flattenTree } from "../tree/model.js";
import { projectTreeDrop, withTreeDestination } from "../tree/project.js";
import { springLoad } from "../tree/spring.js";
import { useDndSelector } from "../react/select.js";
import { DndProvider, useDnd, useSortable } from "../react/kit.js";
import { useSelection, useTreeState } from "../react/multi.js";
import { useCallback, useId, useMemo, useRef, useState } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { isChildPress } from "@kitora/primitives/dom";
//#region src/ui/sortable-tree.tsx
/** Left padding of a root row before any indent, px (matches `px-1` plus the toggle's gap). */
const ROW_INSET_PX = 4;
/** Width of the expand toggle, px (`w-4`); the drop line starts after it. */
const TOGGLE_PX = 16;
/** Marks the expand toggle inside a row: a click on it opens or closes the node instead of selecting. */
const TOGGLE_ATTR = "data-tree-toggle";
/** The preview for a selectable tree: the selected rows stacked with a count badge. */
/** Pure (D120): tree-shaken away when the tree is not imported. */
const STACKED = /* @__PURE__ */ stackedPreview();
/**
* Rows have no fill of their own, so the copy in the drag preview (inside `[data-dnd-preview]`) gets a card
* background, a shadow and full opacity; the selected tint is opaque so a stacked preview never shows through.
*/
const ROW_CLASS = "relative flex h-7 items-center gap-1 rounded-md pe-2 text-[13px] select-none outline-none hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-ring data-[selected]:bg-[color-mix(in_oklab,var(--primary)_12%,var(--card))] data-[dnd-pressing]:ring-2 data-[dnd-pressing]:ring-primary/40 [[data-dnd-preview]_&]:bg-card [[data-dnd-preview]_&]:opacity-100 [[data-dnd-preview]_&]:shadow-md [[data-dnd-preview]_&]:ring-1 [[data-dnd-preview]_&]:ring-border";
/** The chevron, drawn inline (no icon package in the ui layer); rotated when open. */
function Chevron({ open }) {
	return /* @__PURE__ */ jsx("svg", {
		viewBox: "0 0 16 16",
		width: "12",
		height: "12",
		"aria-hidden": "true",
		focusable: "false",
		className: cn("transition-transform rtl:-scale-x-100", open && "rotate-90 rtl:rotate-90"),
		children: /* @__PURE__ */ jsx("path", {
			d: "M6 4l4 4-4 4",
			fill: "none",
			stroke: "currentColor",
			strokeWidth: "1.6",
			strokeLinecap: "round",
			strokeLinejoin: "round"
		})
	});
}
/** One row; registration and drag state come from `useSortable`. */
function Row({ row, index, tree, line }) {
	const { props, indent } = tree;
	const disabled = props.isDisabled?.(row.node) ?? false;
	const id = row.id;
	const dnd = useDnd();
	const { ref, isDragging } = useSortable({
		id,
		container: tree.container,
		index,
		data: id,
		disabled,
		dropDisabled: false,
		axis: "y",
		accept: (source) => !tree.refuses(id, source.ids)
	});
	const selected = props.selectable === true && tree.isSelected(id);
	const open = row.childCount > 0 && row.expanded;
	const start = (depth) => ROW_INSET_PX + depth * indent;
	return /* @__PURE__ */ jsxs("li", {
		ref,
		role: "treeitem",
		"aria-level": row.depth + 1,
		"aria-setsize": tree.setSize.get(row.parentId) ?? 1,
		"aria-posinset": row.index + 1,
		"aria-expanded": row.childCount > 0 ? open : void 0,
		"aria-selected": props.selectable ? selected : void 0,
		"aria-disabled": disabled || void 0,
		"data-item": id,
		"data-depth": row.depth,
		"data-selected": selected || void 0,
		tabIndex: tree.focused === id ? 0 : -1,
		onClick: (event) => tree.onRowClick(id, event),
		onKeyDown: (event) => tree.onRowKey(row, event, (dnd?.engine.getState().phase ?? "idle") !== "idle"),
		onFocus: () => tree.onRowFocus(id),
		style: { paddingInlineStart: start(row.depth) },
		className: cn(ROW_CLASS, disabled ? "cursor-not-allowed opacity-60" : "cursor-grab", isDragging && "opacity-50"),
		children: [
			/* @__PURE__ */ jsx("span", {
				[TOGGLE_ATTR]: "",
				"aria-hidden": "true",
				className: cn("inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground", row.childCount > 0 && "cursor-pointer hover:bg-accent"),
				children: row.childCount > 0 ? /* @__PURE__ */ jsx(Chevron, { open }) : null
			}),
			props.renderItem(row.node, {
				depth: row.depth,
				expanded: open,
				childCount: row.childCount,
				isDragging,
				selected,
				disabled
			}),
			line ? /* @__PURE__ */ jsx("span", {
				"aria-hidden": "true",
				"data-tree-line": line.depth,
				className: cn("pointer-events-none absolute end-1 h-0.5 rounded-full bg-primary forced-color-adjust-none forced-colors:bg-[Highlight]", line.edge === "top" ? "-top-px" : "-bottom-px"),
				style: { insetInlineStart: start(line.depth) + TOGGLE_PX }
			}) : null
		]
	});
}
/** The projection the drop line draws, for one drag state; null when there is nothing to draw. */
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
	const anchor = p.after >= 0 ? rows[p.after] : rows[0];
	return anchor ? `${anchor.id}\u0000${p.after >= 0 ? "bottom" : "top"}\u0000${p.depth}` : null;
}
/** The rows inside the provider (they need its hooks). */
function TreeBody({ tree, project }) {
	const dnd = useDnd();
	const key = useDndSelector(dnd, (s) => lineKey(s, tree.rows, project));
	const [lineRow, edge, depth] = key ? key.split("\0") : [];
	const { props } = tree;
	return /* @__PURE__ */ jsx("ul", {
		role: "tree",
		"aria-label": props.label,
		"aria-multiselectable": props.selectable || void 0,
		dir: props.dir,
		[KEYBOARD_MODE_ATTR]: "depth",
		[KEYBOARD_STEP_ATTR]: String(tree.indent),
		"data-tree": "",
		className: cn("flex flex-col rounded-lg border bg-muted/30 p-1", props.className),
		children: tree.rows.map((row, index) => /* @__PURE__ */ jsx(Row, {
			row,
			index,
			tree,
			line: row.id === lineRow ? {
				depth: Number(depth),
				edge: edge === "top" ? "top" : "bottom"
			} : null
		}, row.id))
	});
}
/** All node ids with children, in pre-order. */
function parentIds(nodes) {
	return nodes.flatMap((n) => n.children.length > 0 ? [n.id, ...parentIds(n.children)] : []);
}
/** The styled sortable tree; see the file header. */
function SortableTree(props) {
	const generated = useId();
	const container = props.id ?? generated;
	const indent = props.indent ?? 16;
	const { items, onMove } = useTreeState({
		items: props.items,
		defaultItems: props.defaultItems,
		onItemsChange: props.onItemsChange
	});
	const [collapsed, setCollapsed] = useState(() => {
		const open = props.defaultExpanded;
		if (!open) return /* @__PURE__ */ new Set();
		const start = props.items ?? props.defaultItems ?? [];
		return new Set(parentIds(start).filter((id) => !open.includes(id)));
	});
	const rows = useMemo(() => flattenTree(items, (id) => !collapsed.has(id)), [items, collapsed]);
	const selection = useSelection({ onSelectionChange: props.onSelectionChange });
	const [focused, setFocused] = useState(null);
	const latest = useRef({
		props,
		rows,
		collapsed,
		items
	});
	latest.current = {
		props,
		rows,
		collapsed,
		items
	};
	const toggle = useCallback((id, open) => {
		const { collapsed: current, props: p, items: nodes } = latest.current;
		const shouldOpen = open ?? current.has(id);
		if (shouldOpen === !current.has(id)) return;
		const next = new Set(current);
		if (shouldOpen) next.delete(id);
		else next.add(id);
		latest.current = {
			...latest.current,
			collapsed: next
		};
		setCollapsed(next);
		p.onExpandedChange?.(parentIds(nodes).filter((x) => !next.has(x)));
	}, []);
	const project = useCallback((input) => {
		const { rows: r, props: p } = latest.current;
		return projectTreeDrop({
			rows: r,
			ids: input.source.ids,
			over: input.over,
			offsetX: input.pointer.x - input.origin.x,
			indent: p.indent ?? 16,
			maxDepth: p.maxDepth,
			direction: p.dir
		});
	}, []);
	const refuses = useCallback((id, ids) => {
		const byId = new Map(latest.current.rows.map((r) => [r.id, r]));
		let parent = byId.get(id)?.parentId ?? null;
		while (parent !== null) {
			if (ids.includes(parent)) return true;
			parent = byId.get(parent)?.parentId ?? null;
		}
		return false;
	}, []);
	const spring = props.springLoad ?? 600;
	const plugins = useMemo(() => spring === false ? [] : [springLoad({
		dwellMs: spring,
		canExpand: (id) => latest.current.collapsed.has(id) && latest.current.rows.some((r) => r.id === id && r.childCount > 0),
		expand: (id) => toggle(id, true)
	})], [spring, toggle]);
	const onRowKey = (row, event, dragging) => {
		if (event.target !== event.currentTarget || dragging) return;
		const list = event.currentTarget.closest("[role=tree]");
		const focusRow = (id) => {
			if (id === void 0) return;
			setFocused(id);
			const el = [...list?.querySelectorAll("[data-item]") ?? []].find((x) => x.getAttribute("data-item") === id);
			if (el instanceof HTMLElement) el.focus();
		};
		const at = rows.findIndex((r) => r.id === row.id);
		const run = {
			ArrowDown: () => focusRow(rows[at + 1]?.id),
			ArrowUp: () => focusRow(rows[at - 1]?.id),
			Home: () => focusRow(rows[0]?.id),
			End: () => focusRow(rows.at(-1)?.id),
			ArrowRight: () => row.childCount === 0 ? void 0 : row.expanded ? focusRow(rows[at + 1]?.id) : toggle(row.id, true),
			ArrowLeft: () => row.childCount > 0 && row.expanded ? toggle(row.id, false) : focusRow(row.parentId ?? void 0)
		}[props.dir === "rtl" && (event.key === "ArrowLeft" || event.key === "ArrowRight") ? event.key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft" : event.key];
		if (!run) return;
		event.preventDefault();
		run();
	};
	const onRowClick = (id, event) => {
		if (event.target instanceof Element && event.target.closest(`[${TOGGLE_ATTR}]`)) {
			toggle(id);
			return;
		}
		if (isChildPress(event)) return;
		if (props.selectable) selection.select(id, {
			ctrl: event.ctrlKey,
			meta: event.metaKey,
			shift: event.shiftKey
		}, rows.map((r) => r.id));
	};
	const tree = {
		props,
		container,
		indent,
		rows,
		setSize: useMemo(() => {
			const sizes = /* @__PURE__ */ new Map();
			for (const r of rows) sizes.set(r.parentId, (sizes.get(r.parentId) ?? 0) + 1);
			return sizes;
		}, [rows]),
		focused: focused ?? rows[0]?.id ?? null,
		isSelected: selection.isSelected,
		refuses,
		toggle,
		onRowClick,
		onRowKey,
		onRowFocus: setFocused
	};
	const presentation = props.providerProps?.presentation ?? {
		indicator: "none",
		renderPreview: props.selectable ? STACKED : void 0
	};
	return /* @__PURE__ */ jsx(DndProvider, {
		...props.providerProps,
		plugins: [...props.providerProps?.plugins ?? [], ...plugins],
		presentation,
		selection: props.selectable ? selection.batchFor : void 0,
		project: (op, input) => {
			const p = project(input);
			return p ? withTreeDestination(op, p) : null;
		},
		onMove,
		children: /* @__PURE__ */ jsx(TreeBody, {
			tree,
			project
		})
	});
}
//#endregion
export { SortableTree };
