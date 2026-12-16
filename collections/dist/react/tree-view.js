"use client";
import { flatten, itemRows } from "../core/model.js";
import { filterNodes } from "../core/filter.js";
import { selectRange, toggleAll, toggleSelection } from "../core/selection.js";
import { checkState, inheritCheck, toggleChecked, withLoaded } from "../core/tree.js";
import { indexSource } from "../dom/roving-source.js";
import { useControllable } from "./controllable.js";
import { useVirtualWindow } from "./virtual.js";
import { fromTextField, runKeyTable } from "./keys.js";
import { useTreeDrag } from "./tree-drag.js";
import { useTreeRename } from "./tree-rename.js";
import { isChildPress } from "@kitora/primitives/dom";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { directionOf, useRoving } from "@kitora/keyboard/roving";
//#region src/react/tree-view.ts
/** Where a branch's lazy load is. */
const TREE_LOAD_STATES = ["loading", "error"];
/** No branch loaded yet (one shared instance, so the uncontrolled seed is stable). */
const NOTHING_LOADED = /* @__PURE__ */ new Map();
/** See the file header. */
function useTreeView({ items, selectionMode = "single", value, defaultValue = [], onChange, expanded: expandedProp, defaultExpanded = [], onExpandedChange, checkboxes = false, checked: checkedProp, defaultChecked = [], onCheckedChange, loadChildren, loaded: loadedProp, onLoadedChange, onAction, filter = "", match, virtual = false, rowHeight, onEscape, draggable, canDrop, onMove, canHaveChildren, maxDepth, springLoad, activation, dragLabels, renamable, onRename, validateName, renameLabels }) {
	const mode = checkboxes ? "none" : selectionMode;
	const [selected, setSelected] = useControllable(value, defaultValue, (ids) => onChange?.([...ids]));
	const [expanded, setExpanded] = useControllable(expandedProp, defaultExpanded, (ids) => onExpandedChange?.([...ids]));
	const [checked, setChecked] = useControllable(checkedProp, defaultChecked, (ids) => onCheckedChange?.([...ids]));
	const [loaded, setLoaded] = useControllable(loadedProp, NOTHING_LOADED, onLoadedChange);
	const latestLoaded = useRef(loaded);
	latestLoaded.current = loaded;
	const [loading, setLoading] = useState(/* @__PURE__ */ new Map());
	const anchor = useRef(null);
	const latestChecked = useRef(checked);
	latestChecked.current = checked;
	const tree = useMemo(() => withLoaded(items, loaded), [items, loaded]);
	const filtered = useMemo(() => filterNodes(tree, filter, match), [
		tree,
		filter,
		match
	]);
	const open = useMemo(() => /* @__PURE__ */ new Set([...expanded, ...filtered.expand]), [expanded, filtered.expand]);
	const rows = useMemo(() => itemRows(flatten(filtered.nodes, { expanded: open })), [filtered.nodes, open]);
	const display = useMemo(() => {
		const out = [];
		for (const row of rows) {
			out.push({
				kind: "item",
				key: row.key,
				row
			});
			const state = loading.get(row.item.id);
			if (row.expanded && state && !row.item.children?.length) out.push({
				kind: "status",
				key: `status:${row.item.id}`,
				level: row.level + 1,
				status: state,
				item: row.item
			});
		}
		return out;
	}, [rows, loading]);
	const order = useMemo(() => rows.map((r) => r.item.id), [rows]);
	const checkedSet = useMemo(() => new Set(checked), [checked]);
	const selectedSet = useMemo(() => new Set(selected), [selected]);
	const win = useVirtualWindow(display.length, rowHeight, virtual);
	const disabled = (id) => rows.find((r) => r.item.id === id)?.item.disabled === true;
	const load = (item) => {
		if (!loadChildren) return;
		setLoading((m) => new Map(m).set(item.id, "loading"));
		loadChildren(item).then((kids) => {
			const nextLoaded = new Map(latestLoaded.current).set(item.id, kids);
			latestLoaded.current = nextLoaded;
			setLoaded(nextLoaded);
			const now = latestChecked.current;
			const next = inheritCheck(now, item.id, kids);
			if (next !== now) {
				latestChecked.current = next;
				setChecked(next);
			}
			setLoading((m) => {
				const next = new Map(m);
				next.delete(item.id);
				return next;
			});
		}, () => setLoading((m) => new Map(m).set(item.id, "error")));
	};
	const setOpen = (row, on) => {
		if (!row.branch || row.expanded === on) return;
		setExpanded(on ? [...expanded, row.item.id] : expanded.filter((id) => id !== row.item.id));
		if (on && row.item.hasChildren && !row.item.children?.length && !loaded.has(row.item.id) && loading.get(row.item.id) !== "loading") load(row.item);
	};
	const select = (row, shift = false) => {
		if (row.item.disabled) return;
		if (checkboxes) {
			setChecked([...toggleChecked(row.item, checkedSet)]);
			return;
		}
		if (mode === "none") return;
		if (mode === "multiple" && shift) setSelected(selectRange(selected, order, anchor.current, row.item.id, disabled));
		else setSelected(toggleSelection(selected, row.item.id, mode));
		anchor.current = row.item.id;
	};
	const source = indexSource(win.element, rows, (i) => {
		const row = rows[i];
		return row ? display.findIndex((d) => d.kind === "item" && d.row === row) : 0;
	}, rowHeight);
	const { ref, roving } = useRoving({
		source,
		typeahead: true,
		initial: selected[0] === void 0 || order.indexOf(selected[0]) < 0 ? void 0 : order.indexOf(selected[0]),
		onActivate: (i) => {
			const row = rows[i];
			if (!row) return;
			if (onAction && !row.branch) onAction(row.item);
			else if (row.branch && mode === "none" && !checkboxes) setOpen(row, !row.expanded);
			else select(row);
		}
	});
	const focusIndex = (i) => roving?.setActive(i, { focus: true });
	const pendingFocus = useRef(null);
	const focusItem = (id) => {
		const i = order.indexOf(id);
		if (i >= 0) focusIndex(i);
		else pendingFocus.current = id;
	};
	useLayoutEffect(() => {
		const id = pendingFocus.current;
		if (id === null) return;
		const i = order.indexOf(id);
		if (i < 0) return;
		pendingFocus.current = null;
		roving?.setActive(i, { focus: true });
	});
	const latestRows = useRef(rows);
	latestRows.current = rows;
	const latestTree = useRef(tree);
	latestTree.current = tree;
	const rename = useTreeRename({
		renamable,
		onRename,
		validateName,
		labels: renameLabels,
		itemOf: (id) => findItem(latestTree.current, id),
		focusRow: (id) => {
			const i = latestRows.current.findIndex((r) => r.item.id === id);
			if (i >= 0) roving?.setActive(i, { focus: true });
			else pendingFocus.current = id;
		}
	});
	const renamingRef = useRef(null);
	renamingRef.current = rename.state?.id ?? null;
	const drag = useTreeDrag({
		draggable,
		canDrop,
		onMove,
		canHaveChildren,
		maxDepth,
		springLoad,
		activation,
		labels: dragLabels,
		tree,
		rows,
		loaded: new Set(loaded.keys()),
		filter,
		selected: selectedSet,
		multiple: mode === "multiple",
		renaming: renamingRef.current,
		open: (id) => {
			const row = latestRows.current.find((r) => r.item.id === id);
			if (row?.branch) setOpen(row, true);
			else if (!expanded.includes(id)) setExpanded([...expanded, id]);
		},
		onSettle: (id) => {
			pendingFocus.current = id;
			const i = latestRows.current.findIndex((r) => r.item.id === id);
			if (i >= 0) {
				pendingFocus.current = null;
				roving?.setActive(i, { focus: true });
			}
		},
		onApplied: () => {
			if (latestLoaded.current.size > 0) {
				latestLoaded.current = NOTHING_LOADED;
				setLoaded(NOTHING_LOADED);
			}
		}
	});
	const extend = (row, i, step) => {
		let next = i + step;
		while (rows[next]?.item.disabled) next += step;
		const target = rows[next];
		if (!target) return;
		if (anchor.current === null) anchor.current = row.item.id;
		focusIndex(next);
		setSelected(selectRange(selected, order, anchor.current, target.item.id, disabled));
	};
	const openSiblings = (row) => {
		const siblings = rows.filter((r) => r.parentId === row.parentId && r.branch && !r.expanded);
		setExpanded([...expanded, ...siblings.map((r) => r.item.id)]);
		for (const r of siblings) if (r.item.hasChildren && !r.item.children?.length && !loaded.has(r.item.id)) load(r.item);
	};
	const onKeyDown = (event) => {
		if (fromTextField(event)) return;
		if (!roving) return;
		const i = roving.active();
		const row = rows[i];
		if (!row) return;
		const rtl = directionOf(event.currentTarget) === "rtl";
		runKeyTable(event, [
			{
				keys: rtl ? "ArrowLeft" : "ArrowRight",
				run: () => {
					if (row.branch && !row.expanded) setOpen(row, true);
					else if (row.expanded && rows[i + 1]?.parentId === row.item.id) focusIndex(i + 1);
				}
			},
			{
				keys: rtl ? "ArrowRight" : "ArrowLeft",
				run: () => {
					if (row.expanded) setOpen(row, false);
					else if (row.parentId !== null) focusIndex(order.indexOf(row.parentId));
				}
			},
			{
				keys: "Space",
				run: () => select(row)
			},
			{
				keys: "Shift+Space",
				run: () => select(row, true)
			},
			{
				keys: "*",
				run: () => openSiblings(row)
			},
			{
				keys: "Shift+ArrowDown",
				when: mode === "multiple",
				run: () => extend(row, i, 1)
			},
			{
				keys: "Shift+ArrowUp",
				when: mode === "multiple",
				run: () => extend(row, i, -1)
			},
			{
				keys: "Mod+A",
				when: mode === "multiple",
				run: () => setSelected(toggleAll(selected, order, disabled))
			},
			{
				keys: "Escape",
				when: onEscape !== void 0,
				run: () => onEscape?.()
			},
			{
				keys: "F2",
				when: rename.canRename(row.item.id),
				run: () => rename.start(row.item.id)
			}
		]);
	};
	const itemState = (row) => ({
		selected: selectedSet.has(row.item.id),
		expanded: row.expanded,
		branch: row.branch,
		disabled: row.item.disabled === true,
		loading: loading.get(row.item.id) === "loading",
		check: checkState(row.item, checkedSet),
		checkboxes,
		level: row.level,
		renaming: rename.state?.id === row.item.id
	});
	return {
		visibleRows: virtual ? display.slice(win.range.start, win.range.end) : display,
		allRows: display,
		rows,
		empty: rows.length === 0,
		filter,
		virtual,
		range: win.range,
		rootProps: {
			ref: (el) => {
				ref(el);
				win.ref(el);
			},
			role: "tree",
			"aria-multiselectable": mode === "multiple" || void 0,
			onKeyDown
		},
		itemProps: (row) => {
			const state = itemState(row);
			return {
				role: "treeitem",
				"data-roving-item": "",
				"data-index": row.index,
				"data-roving-label": row.item.label,
				"data-selected": state.selected ? "" : void 0,
				"data-expanded": row.branch && row.expanded ? "" : void 0,
				"data-disabled": state.disabled ? "" : void 0,
				"aria-level": row.level,
				"aria-setsize": row.setsize,
				"aria-posinset": row.posinset,
				"aria-expanded": row.branch ? row.expanded : void 0,
				"aria-selected": mode === "none" ? void 0 : state.selected,
				"aria-checked": checkboxes ? state.check === "mixed" ? "mixed" : state.check === "checked" : void 0,
				"aria-disabled": state.disabled || void 0,
				"aria-busy": state.loading || state.renaming && rename.state?.pending || void 0,
				onClick: (event) => {
					if (!isChildPress(event)) select(row, event.shiftKey);
				},
				onDoubleClick: (event) => {
					if (isChildPress(event)) return;
					if (row.branch) setOpen(row, !row.expanded);
					else onAction?.(row.item);
				}
			};
		},
		itemState,
		toggle: (row) => setOpen(row, !row.expanded),
		retry: load,
		focusItem,
		drag,
		startRename: rename.start,
		canRename: rename.canRename,
		rename: rename.state,
		renameInputProps: rename.inputProps,
		renameErrorId: rename.errorId
	};
}
/** Item `id` anywhere in `items`, or undefined. */
function findItem(items, id) {
	for (const item of items) {
		if (item.id === id) return item;
		const inner = item.children ? findItem(item.children, id) : void 0;
		if (inner) return inner;
	}
}
//#endregion
export { TREE_LOAD_STATES, useTreeView };
