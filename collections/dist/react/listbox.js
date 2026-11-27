"use client";
import { flatten, itemRows } from "../core/model.js";
import { selectRange, toggleAll, toggleSelection } from "../core/selection.js";
import { indexSource } from "../dom/roving-source.js";
import { useControllable } from "./controllable.js";
import { useVirtualWindow } from "./virtual.js";
import { runKeyTable } from "./keys.js";
import { useId, useMemo, useRef } from "react";
import { useRoving } from "@kitora/keyboard/roving";
//#region src/react/listbox.ts
/** How many options may be selected. */
const LISTBOX_SELECTION_MODES = ["single", "multiple"];
/** See the file header. */
function useListbox({ items, selectionMode = "single", value, defaultValue = [], onChange, selectionFollowsFocus = false, onAction, virtual = false, rowHeight }) {
	const idPrefix = useId();
	const [selected, setSelected] = useControllable(value, defaultValue, (ids) => onChange?.([...ids]));
	const rows = useMemo(() => flatten(items), [items]);
	const options = useMemo(() => itemRows(rows), [rows]);
	const order = useMemo(() => options.map((r) => r.item.id), [options]);
	const anchor = useRef(null);
	const win = useVirtualWindow(rows.length, rowHeight, virtual);
	const multiple = selectionMode === "multiple";
	const disabled = (id) => options.find((r) => r.item.id === id)?.item.disabled === true;
	const source = indexSource(win.element, options, (i) => {
		const row = options[i];
		return row ? rows.indexOf(row) : 0;
	}, rowHeight);
	const pick = (row, shift = false) => {
		if (row.item.disabled) return;
		if (multiple && shift) setSelected(selectRange(selected, order, anchor.current, row.item.id, disabled));
		else setSelected(toggleSelection(selected, row.item.id, selectionMode));
		anchor.current = row.item.id;
	};
	const { ref, roving } = useRoving({
		source,
		typeahead: true,
		initial: selected[0] === void 0 || order.indexOf(selected[0]) < 0 ? void 0 : order.indexOf(selected[0]),
		onActivate: (i) => {
			const row = options[i];
			if (!row) return;
			if (onAction) onAction(row.item);
			else pick(row);
		},
		onActiveChange: (i) => {
			const row = options[i];
			if (row && selectionFollowsFocus && !multiple && !row.item.disabled) setSelected([row.item.id]);
		}
	});
	const extend = (step) => {
		if (!roving) return;
		const active = options[roving.active()];
		let next = roving.active() + step;
		while (options[next]?.item.disabled) next += step;
		const row = options[next];
		if (!row) return;
		if (anchor.current === null && active) anchor.current = active.item.id;
		roving.setActive(next, { focus: true });
		setSelected(selectRange(selected, order, anchor.current, row.item.id, disabled));
	};
	const onKeyDown = (event) => {
		if (!roving) return;
		const active = options[roving.active()];
		runKeyTable(event, [
			{
				keys: "Space",
				when: active !== void 0,
				run: () => active && pick(active)
			},
			{
				keys: "Shift+Space",
				when: active !== void 0,
				run: () => active && pick(active, true)
			},
			{
				keys: "Shift+ArrowDown",
				when: multiple,
				run: () => extend(1)
			},
			{
				keys: "Shift+ArrowUp",
				when: multiple,
				run: () => extend(-1)
			},
			{
				keys: "Mod+A",
				when: multiple,
				run: () => setSelected(toggleAll(selected, order, disabled))
			}
		]);
	};
	const set = useMemo(() => new Set(selected), [selected]);
	const optionState = (row) => ({
		selected: set.has(row.item.id),
		disabled: row.item.disabled === true,
		multiple
	});
	return {
		rows,
		visibleRows: virtual ? rows.slice(win.range.start, win.range.end) : rows,
		options,
		selected: set,
		selectionMode,
		virtual,
		range: win.range,
		idPrefix,
		rootProps: {
			ref: (el) => {
				ref(el);
				win.ref(el);
			},
			role: "listbox",
			"aria-multiselectable": multiple || void 0,
			"data-selection-mode": selectionMode,
			onKeyDown
		},
		optionProps: (row) => {
			const state = optionState(row);
			return {
				role: "option",
				id: `${idPrefix}-${row.index}`,
				"data-roving-item": "",
				"data-index": row.index,
				"data-roving-label": row.item.label,
				"data-selected": state.selected ? "" : void 0,
				"data-disabled": state.disabled ? "" : void 0,
				"aria-selected": state.selected,
				"aria-disabled": state.disabled || void 0,
				onClick: (event) => pick(row, event.shiftKey)
			};
		},
		optionState,
		select: (ids) => setSelected(ids)
	};
}
//#endregion
export { LISTBOX_SELECTION_MODES, useListbox };
