"use client";
import { flatten, itemRows } from "../core/model.js";
import { selectRange, toggleAll, toggleSelection } from "../core/selection.js";
import { indexSource } from "../dom/roving-source.js";
import { useControllable } from "./controllable.js";
import { useVirtualList } from "./virtual.js";
import { runKeyTable } from "./keys.js";
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from "react";
import { directionOf, listIndex, useRoving } from "@kitora/keyboard/roving";
//#region src/react/item-list.ts
/** `toggle`: a click toggles the row (checkbox style). `replace`: a click makes the row the only selection (file-manager style). */
const ITEM_LIST_SELECTION_BEHAVIORS = ["toggle", "replace"];
/** Row height the virtual window counts in when neither `rowHeight` nor `estimateSize` is given (px). */
const ITEM_LIST_ROW_HEIGHT = 56;
/** Elements a row's Left/Right can land on. */
const FOCUSABLE = "a[href], button, input:not([type=\"hidden\"]), select, textarea, summary, [tabindex], [contenteditable=\"\"], [contenteditable=\"true\"]";
/** A click or key from one of these inside a row belongs to it, not to the row. */
const OWN_CLICK = "a[href], button, input, select, textarea, label, summary, [role=\"checkbox\"], [role=\"switch\"], [role=\"menuitem\"], [role=\"combobox\"], [data-item-list-interactive]";
/** Keys that edit text: arrows inside these stay with the field. */
const TEXT_ENTRY = "input:not([type=\"checkbox\"]):not([type=\"radio\"]):not([type=\"button\"]):not([type=\"submit\"]), textarea, select, [contenteditable=\"\"], [contenteditable=\"true\"]";
const sameKeys = (a, b) => a.length === b.length && a.every((key, i) => key === b[i]);
function defaultKey(item) {
	if (typeof item === "object" && item !== null && "id" in item && typeof item.id === "string") return item.id;
	if (typeof item === "string") return item;
	throw new Error("useItemList: an item has no string `id`; pass `getKey`.");
}
function defaultTextValue(item, key) {
	if (typeof item === "string") return item;
	if (typeof item === "object" && item !== null && "label" in item && typeof item.label === "string") return item.label;
	return key;
}
/** The focusable descendants of a row, in document order (never the row itself, never a hidden or disabled control). */
function focusablesIn(row) {
	return [...row.querySelectorAll(FOCUSABLE)].filter((el) => !el.matches(":disabled") && el.closest("[inert], [hidden], [aria-hidden=\"true\"]") === null);
}
/** The things inside a row that would be tab stops. */
const TABBABLE = [
	"a[href]",
	"button",
	"input:not([type=\"hidden\"])",
	"select",
	"textarea",
	"summary",
	"[tabindex]"
].map((part) => `[role="row"] ${part}:not([tabindex="-1"])`).join(", ");
/** Takes the focusable descendants of every row out of the tab order: the list is one tab stop, the arrows reach the rest. */
function removeInnerTabStops(root) {
	for (const el of root.querySelectorAll(TABBABLE)) el.setAttribute("tabindex", "-1");
}
/** See the file header. */
function useItemList({ items, getKey = defaultKey, getTextValue, selectionMode = "none", selectionBehavior = "toggle", selectedKeys, defaultSelectedKeys = [], onSelectionChange, disabledKeys, disallowEmptySelection = false, onAction, virtual = false, rowHeight = 56, estimateSize, overscan, pageSize, dir }) {
	const windowed = virtual || estimateSize !== void 0;
	const multiple = selectionMode === "multiple";
	const [selectedList, setSelected] = useControllable(selectedKeys, defaultSelectedKeys, (keys) => onSelectionChange?.([...keys]));
	const accessors = useRef({
		getKey,
		getTextValue
	});
	accessors.current = {
		getKey,
		getTextValue
	};
	const rows = useMemo(() => items.map((item, index) => {
		const key = accessors.current.getKey(item);
		return {
			key,
			index,
			item,
			textValue: accessors.current.getTextValue?.(item) ?? defaultTextValue(item, key)
		};
	}), [items]);
	const entries = useMemo(() => itemRows(flatten(rows.map((row) => ({
		id: row.key,
		label: row.textValue,
		disabled: typeof row.item === "object" && row.item !== null && "disabled" in row.item && row.item.disabled === true
	})))), [rows]);
	const order = useMemo(() => rows.map((row) => row.key), [rows]);
	const disabledSet = useMemo(() => new Set(disabledKeys), [disabledKeys]);
	const rowDisabled = (index) => entries[index]?.item.disabled === true || disabledSet.has(rows[index]?.key ?? "");
	const keyDisabled = (key) => {
		const index = order.indexOf(key);
		return index < 0 || rowDisabled(index);
	};
	const selected = useMemo(() => new Set(selectedList), [selectedList]);
	const getItemKey = useCallback((index) => rows[index]?.key ?? index, [rows]);
	const list = useVirtualList({
		count: windowed ? rows.length : 0,
		rowHeight,
		estimateSize,
		overscan,
		getItemKey
	});
	const visibleRows = useMemo(() => windowed ? list.items.flatMap((slot) => {
		const row = rows[slot.index];
		return row ? [{
			...row,
			start: slot.start,
			size: slot.size
		}] : [];
	}) : rows, [
		windowed,
		list.items,
		rows
	]);
	const anchor = useRef(null);
	const commit = (next) => {
		if (selectionMode === "none") return;
		if (disallowEmptySelection && next.length === 0) return;
		if (sameKeys(next, selectedList)) return;
		setSelected(next);
	};
	/** A click (or a key standing for one) on row `index`. */
	const pick = (index, how = {}) => {
		const row = rows[index];
		if (!row || selectionMode === "none" || rowDisabled(index)) return;
		const { shift = false, additive = false, touch = false } = how;
		if (multiple && shift) {
			anchor.current ??= row.key;
			commit(selectRange(selectionBehavior === "replace" ? [] : selectedList, order, anchor.current, row.key, keyDisabled));
			return;
		}
		if (additive || selectionBehavior === "toggle" || touch && multiple) commit(toggleSelection(selectedList, row.key, selectionMode, true));
		else commit([row.key]);
		anchor.current = row.key;
	};
	const navigating = useRef(false);
	const pointerType = useRef("mouse");
	const [element, setElement] = useState(null);
	const source = indexSource(element, entries, (i) => i, rowHeight);
	const rovingSource = {
		...source,
		isDisabled: rowDisabled,
		reveal: (index) => {
			if (windowed) list.scrollToIndex(index);
			else source.reveal?.(index);
		}
	};
	const { ref: rovingRef, roving } = useRoving({
		source: rovingSource,
		typeahead: true,
		pageSize,
		dir,
		initial: selectedList[0] === void 0 || order.indexOf(selectedList[0]) < 0 ? void 0 : order.indexOf(selectedList[0]),
		onActivate: (index) => {
			const row = rows[index];
			if (!row || rowDisabled(index)) return;
			if (onAction) onAction(row.item, row.key);
			else pick(index);
		},
		onActiveChange: (index) => {
			if (!navigating.current || selectionBehavior !== "replace" || selectionMode === "none" || rowDisabled(index)) return;
			const row = rows[index];
			if (!row) return;
			commit([row.key]);
			anchor.current = row.key;
		}
	});
	const { viewportRef } = list;
	const ref = useCallback((next) => {
		setElement(next);
		rovingRef(next);
		viewportRef(windowed ? next : null);
	}, [
		rovingRef,
		viewportRef,
		windowed
	]);
	useLayoutEffect(() => {
		if (element) removeInnerTabStops(element);
	});
	useLayoutEffect(() => {
		if (!element || typeof MutationObserver === "undefined") return void 0;
		const observer = new MutationObserver(() => removeInnerTabStops(element));
		observer.observe(element, {
			childList: true,
			subtree: true
		});
		return () => observer.disconnect();
	}, [element]);
	const rowIndexOf = (target) => {
		const row = target instanceof Element ? target.closest("[role=\"row\"][data-index]") : null;
		return row ? Number(row.getAttribute("data-index")) : -1;
	};
	const directionOfRoot = () => dir ?? (element ? directionOf(element) : "ltr");
	/** Left/Right between a row and its focusable children, Up/Down from a child to the next row. Returns true when it acted. */
	const moveInside = (event) => {
		if (event.shiftKey || event.ctrlKey || event.metaKey || event.altKey) return false;
		const target = event.target;
		if (!(target instanceof HTMLElement)) return false;
		const row = target.closest("[role=\"row\"][data-index]");
		if (!row) return false;
		const onRow = row === target;
		if (!onRow && target.matches(TEXT_ENTRY)) return false;
		const rtl = directionOfRoot() === "rtl";
		const forward = rtl ? "ArrowLeft" : "ArrowRight";
		const backward = rtl ? "ArrowRight" : "ArrowLeft";
		if (event.key === forward || event.key === backward) {
			const inner = focusablesIn(row);
			const at = onRow ? -1 : inner.indexOf(target);
			if (!onRow && at < 0) return false;
			if (event.key === forward) {
				const next = inner[at + 1];
				event.preventDefault();
				next?.focus();
				return true;
			}
			if (onRow) return false;
			event.preventDefault();
			const previous = inner[at - 1];
			if (previous) previous.focus();
			else row.focus();
			return true;
		}
		if (!onRow && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
			const move = event.key === "ArrowDown" ? "down" : "up";
			const next = listIndex(move, Number(row.getAttribute("data-index")), {
				count: rows.length,
				isDisabled: rowDisabled
			});
			if (next === null || !roving) return false;
			event.preventDefault();
			roving.setActive(next, { focus: true });
			return true;
		}
		return false;
	};
	const extend = (step) => {
		if (!roving) return;
		const active = rows[roving.active()];
		let next = roving.active() + step;
		while (rows[next] && rowDisabled(next)) next += step;
		const row = rows[next];
		if (!row) return;
		if (anchor.current === null && active) anchor.current = active.key;
		roving.setActive(next, { focus: true });
		commit(selectRange(selectionBehavior === "replace" ? [] : selectedList, order, anchor.current, row.key, keyDisabled));
	};
	const onKeyDownCapture = () => {
		navigating.current = true;
	};
	const onKeyUp = () => {
		navigating.current = false;
	};
	const onKeyDown = (event) => {
		navigating.current = false;
		if (!roving || event.defaultPrevented) return;
		if (moveInside(event)) return;
		const onRow = event.target instanceof HTMLElement && event.target.getAttribute("role") === "row";
		const active = onRow ? roving.active() : -1;
		const inside = onRow || !(event.target instanceof HTMLElement && event.target.matches(TEXT_ENTRY));
		const canSelect = selectionMode !== "none";
		runKeyTable(event, [
			{
				keys: "Space",
				when: onRow && canSelect && active >= 0,
				run: () => pick(active, { additive: true })
			},
			{
				keys: "Shift+Space",
				when: onRow && multiple && active >= 0,
				run: () => pick(active, { shift: true })
			},
			{
				keys: "Shift+ArrowDown",
				when: onRow && multiple,
				run: () => extend(1)
			},
			{
				keys: "Shift+ArrowUp",
				when: onRow && multiple,
				run: () => extend(-1)
			},
			{
				keys: "Mod+A",
				when: inside && multiple,
				run: () => commit(toggleAll(selectedList, order, keyDisabled))
			},
			{
				keys: "Escape",
				when: inside && canSelect && !disallowEmptySelection && selectedList.length > 0,
				run: () => commit([])
			}
		]);
	};
	const onFocus = (event) => {
		const index = rowIndexOf(event.target);
		if (index >= 0 && roving && roving.active() !== index) roving.setActive(index);
	};
	const interactiveInside = (event) => {
		const own = event.target instanceof Element ? event.target.closest(OWN_CLICK) : null;
		return own !== null && own !== event.currentTarget && event.currentTarget.contains(own);
	};
	const rowState = (row) => ({
		key: row.key,
		index: row.index,
		textValue: row.textValue,
		selected: selected.has(row.key),
		disabled: rowDisabled(row.index),
		multiple,
		selectionMode
	});
	return {
		rows,
		visibleRows,
		selected,
		selectionMode,
		selectionBehavior,
		virtual: windowed,
		measured: list.measured,
		total: windowed ? list.total : 0,
		measureElement: list.measureElement,
		rootProps: {
			ref,
			role: "grid",
			"aria-multiselectable": multiple || void 0,
			"aria-rowcount": rows.length,
			"data-selection-mode": selectionMode,
			"data-selection-behavior": selectionBehavior,
			onKeyDownCapture,
			onKeyDown,
			onKeyUp,
			onFocus
		},
		rowProps: (row) => {
			const state = rowState(row);
			return {
				role: "row",
				"data-roving-item": "",
				"data-index": row.index,
				"data-key": row.key,
				"data-selected": state.selected ? "" : void 0,
				"data-disabled": state.disabled ? "" : void 0,
				"aria-selected": selectionMode === "none" ? void 0 : state.selected,
				"aria-disabled": state.disabled || void 0,
				"aria-rowindex": windowed ? row.index + 1 : void 0,
				onClick: (event) => {
					if (event.defaultPrevented || interactiveInside(event)) return;
					pick(row.index, {
						shift: event.shiftKey,
						additive: event.ctrlKey || event.metaKey,
						touch: pointerType.current === "touch"
					});
				},
				onDoubleClick: (event) => {
					if (event.defaultPrevented || interactiveInside(event) || state.disabled) return;
					onAction?.(row.item, row.key);
				},
				onPointerDown: (event) => {
					pointerType.current = event.pointerType;
				}
			};
		},
		rowState,
		toggleRow: (key) => {
			const index = order.indexOf(key);
			if (index >= 0) pick(index, { additive: true });
		},
		select: (keys) => commit([...keys]),
		scrollToIndex: list.scrollToIndex
	};
}
//#endregion
export { ITEM_LIST_ROW_HEIGHT, ITEM_LIST_SELECTION_BEHAVIORS, useItemList };
