"use client";
import { resolveCellRange, useDataGridUI } from "../ui-provider.js";
import { cellScopeOf } from "../keyboard/commands.js";
import { useDataGridCellShortcuts } from "../keyboard/use-cell-shortcuts.js";
import { useDataGridLongPress } from "../keyboard/use-long-press.js";
import { rangeCols, rangeRows } from "@kitora/spreadsheet/core";
import * as React from "react";
import { useAnnounce } from "@kitora/keyboard";
import { NO_DRAG_ATTR } from "@kitora/dnd";
import { directionOf, gridIndex, gridMove } from "@kitora/keyboard/roving";
//#region src/ui/use-cell-range.ts
/**
* `useDataGridCellRange` — cell range selection for a grid renderer (`DataGrid`, and `DataGridVirtual`
* through the same hook): the focused cell with a roving tab stop, a rectangle by press-and-drag, Shift-click
* and Shift + the grid keys, a long press then a tap on touch, the edit hand-off (Enter, F2, a click on the
* focused editable cell) and the announcements. The range itself lives in `DataGridUIProvider`
* (`cellSelection`, controlled or not); this hook publishes the grid's visible axes and drives it.
*
* Positions: rows and columns are the grid's visible data rows (display order, collapsed groups left out) and
* visible data columns (pinned and reordered as drawn). Utility columns (checkbox, drag grip, expand toggle,
* action slots) are not in the axes, so they are never part of a range.
*
* Keys: `gridMove` / `gridIndex` from `@kitora/keyboard/roving` do the maths over `rows × columns` cells,
* with the table's text direction, so Left and Right swap under RTL. The bindings are keyboard-kit commands
* (`useDataGridCellShortcuts`), so a `KeyboardProvider` remaps them.
*
* DOM contract for the renderer: each data cell spreads `cellProps(rowId, columnId)` and draws
* `outlineOf(rowId, columnId)`; the table spreads `tableProps`; the element holding the rows spreads
* `bodyProps`; a row's click handler asks `consumeRowClick(event)` first.
*/
/** Attribute on each data cell (its value is the column id); the row carries `data-row-id`. */
const CELL_ATTR = "data-dg-cell";
/** Pointer distance from a scroller's edge that auto-scrolls during a range drag, and the step per frame. */
const AUTO_SCROLL_EDGE_PX = 32;
const AUTO_SCROLL_STEP_PX = 14;
/** A press inside one of these (other than the editable cell's own display button) belongs to that control. */
const INTERACTIVE = "a[href], button:not([data-dg-edit-display]), input, textarea, select, [contenteditable=\"true\"], [role=\"checkbox\"], [role=\"switch\"], [role=\"combobox\"]";
/** The fill of a cell in the range: the design language's `table` selected fill, else the selected-row tint. */
const RANGE_FILL_CLASS = "bg-[image:linear-gradient(var(--dk-table-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent)),var(--dk-table-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent)))] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]";
/** The focused cell's ring, inside the cell so a neighbour or the sticky header never hides it. */
const CELL_FOCUS_CLASS = "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** "4 rows by 2 columns selected". */
function describeRange(range) {
	const rows = rangeRows(range);
	const cols = rangeCols(range);
	return `${rows} ${rows === 1 ? "row" : "rows"} by ${cols} ${cols === 1 ? "column" : "columns"} selected`;
}
let nextGrid = 0;
const sameCell = (a, b) => !!a && !!b && a.rowId === b.rowId && a.columnId === b.columnId;
/** Spreadsheet-style cell range selection for a grid renderer: focused cell, drag, Shift-click and Shift+keys ranges, and the edit hand-off. */
function useDataGridCellRange({ enabled, rowIds, columnIds, isEditable, scrollerRef, tableRef, revealRow }) {
	const { cellSelection, setCellSelection, setCellAxes } = useDataGridUI();
	const announce = useAnnounce();
	const [scope] = React.useState(() => `datagrid-cells-${++nextGrid}`);
	const [activeCell, setActiveCell] = React.useState(null);
	const [editingCell, setEditingCell] = React.useState(null);
	/** Set by a keyboard move or an edit's end: the next render focuses the active cell. */
	const pendingFocus = React.useRef(false);
	React.useEffect(() => {
		if (!enabled) return void 0;
		setCellAxes({
			rowIds,
			columnIds
		});
	}, [
		enabled,
		rowIds,
		columnIds,
		setCellAxes
	]);
	React.useEffect(() => enabled ? () => setCellAxes(null) : void 0, [enabled, setCellAxes]);
	const rowIndex = React.useMemo(() => new Map(rowIds.map((id, i) => [id, i])), [rowIds]);
	const colIndex = React.useMemo(() => new Map(columnIds.map((id, i) => [id, i])), [columnIds]);
	const range = React.useMemo(() => enabled ? resolveCellRange(cellSelection, {
		rowIds,
		columnIds
	}) : null, [
		enabled,
		cellSelection,
		rowIds,
		columnIds
	]);
	const visible = (cell) => !!cell && rowIndex.has(cell.rowId) && colIndex.has(cell.columnId);
	const firstCell = rowIds[0] !== void 0 && columnIds[0] !== void 0 ? {
		rowId: rowIds[0],
		columnId: columnIds[0]
	} : null;
	const selectionFocus = cellSelection?.focus ?? null;
	const tabCell = visible(activeCell) ? activeCell : visible(selectionFocus) ? selectionFocus : firstCell;
	const cellAt = (row, col) => {
		const rowId = rowIds[row];
		const columnId = columnIds[col];
		return rowId === void 0 || columnId === void 0 ? null : {
			rowId,
			columnId
		};
	};
	const indexOf = (cell) => ({
		row: rowIndex.get(cell.rowId) ?? 0,
		col: colIndex.get(cell.columnId) ?? 0
	});
	/** The data cell element of `cell`, looked up under the table. */
	const cellElement = React.useCallback((cell) => {
		const table = tableRef.current;
		if (!table) return null;
		for (const el of table.querySelectorAll(`[${CELL_ATTR}]`)) if (el.getAttribute("data-dg-cell") === cell.columnId && el.closest("[data-row-id]")?.getAttribute("data-row-id") === cell.rowId) return el;
		return null;
	}, [tableRef]);
	const revealed = React.useRef(null);
	React.useLayoutEffect(() => {
		if (!pendingFocus.current || !enabled || editingCell || !tabCell) return;
		const el = cellElement(tabCell);
		if (!el) {
			const index = rowIndex.get(tabCell.rowId);
			if (revealRow && index !== void 0 && revealed.current !== tabCell.rowId) {
				revealed.current = tabCell.rowId;
				revealRow(index);
			} else if (!revealRow) pendingFocus.current = false;
			return;
		}
		pendingFocus.current = false;
		revealed.current = null;
		el.focus({ preventScroll: true });
		el.scrollIntoView?.({
			block: "nearest",
			inline: "nearest"
		});
	});
	const select = React.useCallback((anchor, focus, moveActive = true) => {
		setCellSelection({
			anchor,
			focus
		});
		if (moveActive) setActiveCell(focus);
	}, [setCellSelection]);
	const setEditing = React.useCallback((cell, editing) => {
		if (editing) {
			setEditingCell(cell);
			return;
		}
		setEditingCell((cur) => sameCell(cur, cell) ? null : cur);
		const active = typeof document === "undefined" ? null : document.activeElement;
		if (!active || active === document.body || tableRef.current?.contains(active)) pendingFocus.current = true;
	}, [tableRef]);
	const onAction = (action) => {
		const total = rowIds.length * columnIds.length;
		const current = tabCell;
		if (!enabled || total === 0 || !current) return;
		switch (action.type) {
			case "move": {
				const dir = tableRef.current ? directionOf(tableRef.current) : "ltr";
				const nav = gridMove({
					key: action.key,
					ctrlKey: action.corner
				}, { dir });
				if (!nav) return;
				const base = action.extend && cellSelection && visible(cellSelection.focus) ? cellSelection.focus : current;
				const at = indexOf(base);
				const rowEl = cellElement(base)?.closest("tr, [role=\"row\"]");
				const rowHeight = rowEl instanceof HTMLElement ? rowEl.offsetHeight : 0;
				const pageRows = rowHeight > 0 ? Math.max(1, Math.floor(window.innerHeight / rowHeight) - 1) : void 0;
				const next = gridIndex(nav, at.row * columnIds.length + at.col, {
					count: total,
					columns: columnIds.length,
					...pageRows ? { pageRows } : {}
				});
				if (next === null) return;
				const target = cellAt(Math.floor(next / columnIds.length), next % columnIds.length);
				if (!target) return;
				pendingFocus.current = true;
				if (action.extend) {
					const anchor = cellSelection && visible(cellSelection.anchor) ? cellSelection.anchor : current;
					select(anchor, target);
					const r = resolveCellRange({
						anchor,
						focus: target
					}, {
						rowIds,
						columnIds
					});
					if (r) announce(describeRange(r));
				} else select(target, target);
				return;
			}
			case "selectRow": {
				const at = indexOf(current);
				const start = cellAt(at.row, 0);
				const end = cellAt(at.row, columnIds.length - 1);
				if (!start || !end) return;
				select(start, end, false);
				announce(describeRange({
					r0: at.row,
					c0: 0,
					r1: at.row,
					c1: columnIds.length - 1
				}));
				return;
			}
			case "selectAll": {
				const start = cellAt(0, 0);
				const end = cellAt(rowIds.length - 1, columnIds.length - 1);
				if (!start || !end) return;
				select(start, end, false);
				announce(describeRange({
					r0: 0,
					c0: 0,
					r1: rowIds.length - 1,
					c1: columnIds.length - 1
				}));
				return;
			}
			case "clear":
				setCellSelection(null);
				return;
			case "edit":
				if (isEditable(current.rowId, current.columnId)) setEditingCell(current);
				return;
		}
	};
	useDataGridCellShortcuts({
		enabled,
		scope,
		onAction,
		hasRange: range !== null
	});
	const drag = React.useRef(null);
	const suppressRowClick = React.useRef(false);
	const touchAnchor = React.useRef(null);
	const lastPointer = React.useRef("mouse");
	/** The data cell under an event target, with its ids. */
	const cellFromTarget = React.useCallback((target) => {
		if (!(target instanceof Element)) return null;
		const el = target.closest(`[${CELL_ATTR}]`);
		if (!el || !tableRef.current?.contains(el)) return null;
		const rowId = el.closest("[data-row-id]")?.getAttribute("data-row-id");
		const columnId = el.getAttribute(CELL_ATTR);
		if (!rowId || !columnId) return null;
		return {
			el,
			cell: {
				rowId,
				columnId
			}
		};
	}, [tableRef]);
	React.useEffect(() => {
		if (!cellSelection) touchAnchor.current = null;
	}, [cellSelection]);
	const stopDrag = React.useCallback(() => {
		const d = drag.current;
		if (!d) return;
		cancelAnimationFrame(d.frame);
		drag.current = null;
		document.body.style.userSelect = "";
	}, []);
	React.useEffect(() => stopDrag, [stopDrag]);
	const extendTo = React.useCallback((x, y) => {
		const d = drag.current;
		if (!d) return;
		const hit = cellFromTarget(document.elementFromPoint(x, y));
		if (!hit || sameCell(hit.cell, cellSelection?.focus)) return;
		if (!sameCell(hit.cell, d.start)) d.moved = true;
		setCellSelection({
			anchor: d.anchor,
			focus: hit.cell
		});
	}, [
		cellFromTarget,
		cellSelection,
		setCellSelection
	]);
	const extendRef = React.useRef(extendTo);
	extendRef.current = extendTo;
	/** One auto-scroll frame: near an edge of the horizontal scroller or of the window, scroll and re-hit-test. */
	const autoScroll = React.useCallback(() => {
		const d = drag.current;
		if (!d) return;
		let moved = false;
		const scroller = scrollerRef.current;
		if (scroller) {
			const r = scroller.getBoundingClientRect();
			if (d.x < r.left + AUTO_SCROLL_EDGE_PX && d.x >= r.left - AUTO_SCROLL_EDGE_PX) {
				scroller.scrollBy({ left: -14 });
				moved = true;
			} else if (d.x > r.right - AUTO_SCROLL_EDGE_PX && d.x <= r.right + AUTO_SCROLL_EDGE_PX) {
				scroller.scrollBy({ left: AUTO_SCROLL_STEP_PX });
				moved = true;
			}
			if (scroller.scrollHeight > scroller.clientHeight) {
				if (d.y < r.top + AUTO_SCROLL_EDGE_PX) {
					scroller.scrollBy({ top: -14 });
					moved = true;
				} else if (d.y > r.bottom - AUTO_SCROLL_EDGE_PX) {
					scroller.scrollBy({ top: AUTO_SCROLL_STEP_PX });
					moved = true;
				}
			}
		}
		if (d.y < AUTO_SCROLL_EDGE_PX) {
			window.scrollBy({ top: -14 });
			moved = true;
		} else if (d.y > window.innerHeight - AUTO_SCROLL_EDGE_PX) {
			window.scrollBy({ top: AUTO_SCROLL_STEP_PX });
			moved = true;
		}
		if (moved) extendRef.current(d.x, d.y);
		d.frame = requestAnimationFrame(autoScroll);
	}, [scrollerRef]);
	const isEditableRef = React.useRef(isEditable);
	isEditableRef.current = isEditable;
	React.useEffect(() => {
		if (!enabled) return void 0;
		const onMove = (e) => {
			const d = drag.current;
			if (!d) return;
			d.x = e.clientX;
			d.y = e.clientY;
			extendRef.current(e.clientX, e.clientY);
		};
		const onUp = () => {
			const d = drag.current;
			if (!d) return;
			if (d.moved) suppressRowClick.current = true;
			else if (d.wasActive && isEditableRef.current(d.start.rowId, d.start.columnId)) setEditingCell(d.start);
			stopDrag();
		};
		document.addEventListener("pointermove", onMove);
		document.addEventListener("pointerup", onUp);
		document.addEventListener("pointercancel", stopDrag);
		return () => {
			document.removeEventListener("pointermove", onMove);
			document.removeEventListener("pointerup", onUp);
			document.removeEventListener("pointercancel", stopDrag);
		};
	}, [enabled, stopDrag]);
	const longPress = useDataGridLongPress({
		enabled,
		selector: `[${CELL_ATTR}]`,
		getRowId: (el) => el.getAttribute(CELL_ATTR),
		onLongPress: (_columnId, event) => {
			const hit = cellFromTarget(event.target);
			if (!hit) return;
			touchAnchor.current = hit.cell;
			select(hit.cell, hit.cell);
			hit.el.focus({ preventScroll: true });
		}
	});
	const onPointerDown = (e) => {
		lastPointer.current = e.pointerType;
		suppressRowClick.current = false;
		longPress.onPointerDown(e);
		if (!enabled || e.button !== 0 || e.pointerType === "touch") return;
		const hit = cellFromTarget(e.target);
		if (!hit || e.target instanceof Element && e.target.closest(INTERACTIVE) && hit.el.contains(e.target.closest(INTERACTIVE))) return;
		if (sameCell(editingCell, hit.cell)) return;
		if (e.metaKey || e.ctrlKey || e.altKey) return;
		e.preventDefault();
		const wasActive = sameCell(tabCell, hit.cell) && document.activeElement === hit.el;
		hit.el.focus({ preventScroll: true });
		const anchor = e.shiftKey && cellSelection && visible(cellSelection.anchor) ? cellSelection.anchor : hit.cell;
		select(anchor, hit.cell);
		document.body.style.userSelect = "none";
		drag.current = {
			anchor,
			start: hit.cell,
			moved: false,
			wasActive: wasActive && !e.shiftKey,
			x: e.clientX,
			y: e.clientY,
			frame: 0
		};
		drag.current.frame = requestAnimationFrame(autoScroll);
	};
	const onClick = (e) => {
		if (!enabled || lastPointer.current !== "touch" || longPress.shouldSuppressClick()) return;
		const hit = cellFromTarget(e.target);
		if (!hit) return;
		if (touchAnchor.current && visible(touchAnchor.current)) {
			select(touchAnchor.current, hit.cell);
			const r = resolveCellRange({
				anchor: touchAnchor.current,
				focus: hit.cell
			}, {
				rowIds,
				columnIds
			});
			if (r) announce(describeRange(r));
		} else select(hit.cell, hit.cell);
		hit.el.focus({ preventScroll: true });
	};
	const onContextMenu = (e) => {
		if (!enabled) return;
		const hit = cellFromTarget(e.target);
		if (!hit || outlineOf(hit.cell.rowId, hit.cell.columnId)) return;
		select(hit.cell, hit.cell);
		hit.el.focus({ preventScroll: true });
	};
	const selectRange = (r) => {
		const anchor = cellAt(r.r0, r.c0);
		const focusCell = cellAt(r.r1, r.c1);
		if (anchor && focusCell) select(anchor, focusCell, false);
	};
	const consumeRowClick = (e) => {
		if (!enabled) return false;
		if (suppressRowClick.current) {
			suppressRowClick.current = false;
			return true;
		}
		return e.shiftKey && !!cellFromTarget(e.target);
	};
	const cellProps = (rowId, columnId) => {
		if (!enabled) return {};
		const selected = !!range && (() => {
			const r = rowIndex.get(rowId);
			const c = colIndex.get(columnId);
			return r !== void 0 && c !== void 0 && r >= range.r0 && r <= range.r1 && c >= range.c0 && c <= range.c1;
		})();
		return {
			role: "gridcell",
			"aria-selected": selected,
			tabIndex: tabCell && tabCell.rowId === rowId && tabCell.columnId === columnId ? 0 : -1,
			[CELL_ATTR]: columnId,
			"data-kb-scope": cellScopeOf(scope),
			"data-in-range": selected ? "" : void 0,
			[NO_DRAG_ATTR]: "",
			onFocus: (e) => {
				if (e.target === e.currentTarget && !sameCell(activeCell, {
					rowId,
					columnId
				})) setActiveCell({
					rowId,
					columnId
				});
			}
		};
	};
	const outlineOf = (rowId, columnId) => {
		if (!range) return null;
		const r = rowIndex.get(rowId);
		const c = colIndex.get(columnId);
		if (r === void 0 || c === void 0 || r < range.r0 || r > range.r1 || c < range.c0 || c > range.c1) return null;
		return {
			top: r === range.r0,
			bottom: r === range.r1,
			start: c === range.c0,
			end: c === range.c1
		};
	};
	const inRangeAt = (rowId, columnId) => outlineOf(rowId, columnId) !== null;
	return {
		range,
		tabCell,
		editingCell,
		setEditing,
		cellProps,
		outlineOf,
		inRange: inRangeAt,
		tableProps: enabled ? {
			role: "grid",
			"aria-multiselectable": true
		} : {},
		bodyProps: enabled ? {
			onPointerDown,
			onPointerUp: longPress.onPointerUp,
			onPointerMove: longPress.onPointerMove,
			onPointerCancel: longPress.onPointerCancel,
			onClick,
			onContextMenu
		} : {},
		selectRange,
		consumeRowClick
	};
}
//#endregion
export { CELL_ATTR, CELL_FOCUS_CLASS, RANGE_FILL_CLASS, describeRange, useDataGridCellRange };
