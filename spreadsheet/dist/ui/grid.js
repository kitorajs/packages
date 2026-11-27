"use client";
import { colName, inRange, rangeName, rangeOf } from "../core/address.js";
import { refSpans } from "../core/formula.js";
import { fillTarget } from "../core/store.js";
import { columnAt, columnLefts, sameViewport, visibleWindow } from "../dom/geometry.js";
import { trackPointer } from "../dom/pointer.js";
import { canvasTextMeasurer } from "../dom/measure.js";
import { bindClipboard } from "../dom/clipboard.js";
import { defaultGridKeymap } from "../dom/keymap.js";
import { useSheetState, useSpreadsheetContext } from "../react/store-hooks.js";
import { detectPlatform, strokeFromEvent } from "@kitora/keyboard";
import { memo, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { Input } from "@kitora/ui/input";
//#region src/ui/grid.tsx
/** Colours for the references of a formula being edited, in order of appearance (Sheets does the same). */
const REF_COLORS = [
	"#2563eb",
	"#dc2626",
	"#9333ea",
	"#ea580c",
	"#0891b2",
	"#16a34a"
];
/**
* Opaque tints. Headers, the gutter and frozen cells sit over scrolled content, so a
* translucent `bg-primary/15` would let the cells underneath show through.
*/
const HEADER_BG = "bg-muted";
const HEADER_SELECTED_BG = "bg-[color-mix(in_oklab,var(--color-primary)_18%,var(--color-muted))]";
const CELL_SELECTED_BG = "bg-[color-mix(in_oklab,var(--color-primary)_10%,var(--color-background))]";
/** Pointer distance from the edge (px) that starts auto-scrolling during a drag. */
const AUTOSCROLL_EDGE = 12;
/** How many empty neighbours a long text may run across. */
const MAX_SPILL_COLS = 6;
/** Horizontal padding auto-fit adds around the widest text. */
const AUTOFIT_PADDING = 16;
const ALIGN_CLASS = {
	left: "text-left",
	center: "text-center",
	right: "text-right"
};
const Cell = /* @__PURE__ */ memo(function Cell({ id, row, col, left, top, width, height, text, align, bold, italic, error, selected, active, spill, content, className }) {
	return /* @__PURE__ */ jsxs("div", {
		id,
		role: "gridcell",
		"aria-colindex": col + 2,
		"aria-selected": selected || active,
		"data-row": row,
		"data-col": col,
		"data-align": align,
		"data-selected": selected || void 0,
		"data-active": active || void 0,
		"data-error": error || void 0,
		className: cn("absolute overflow-hidden border-r border-b border-border/70 bg-background px-1.5 text-[13px] text-ellipsis whitespace-pre tabular-nums", ALIGN_CLASS[align], bold && "font-semibold", italic && "italic", error && "text-destructive", selected && CELL_SELECTED_BG, spill > 0 && "overflow-visible", className),
		style: {
			left,
			top,
			width,
			height,
			lineHeight: `${height - 1}px`
		},
		children: [content !== null ? content : spill > 0 ? /* @__PURE__ */ jsx("span", {
			className: "pointer-events-none absolute top-0 left-1.5 z-[1] overflow-hidden text-ellipsis",
			style: { width: width + spill - 12 },
			children: text
		}) : text, active ? /* @__PURE__ */ jsx("span", {
			"aria-hidden": true,
			className: "pointer-events-none absolute inset-0 ring-2 ring-primary ring-inset"
		}) : null]
	});
});
/** The measurer auto-fit uses when the host passes none (one shared canvas). */
const defaultMeasure = canvasTextMeasurer();
function range(from, to) {
	const out = [];
	for (let i = from; i <= to; i++) out.push(i);
	return out;
}
/** The grid. Place it inside `<SpreadsheetProvider>` / `<Spreadsheet.Root>` (or use `<Spreadsheet>`, which does). */
function SpreadsheetGrid({ className, classNames, label = "Spreadsheet", keymap = defaultGridKeymap, measureText = defaultMeasure, renderCell }) {
	const { store, api } = useSpreadsheetContext();
	const state = useSheetState(store);
	const { rows, cols, rowHeight: rh, freeze, selection, edit, clipRange } = state;
	const lefts = useMemo(() => columnLefts(state.colWidths), [state.colWidths]);
	const gridId = useId();
	const scroller = useRef(null);
	const [vp, setVp] = useState({
		r0: freeze.rows,
		r1: Math.min(rows - 1, freeze.rows + 40),
		c0: freeze.cols,
		c1: Math.min(cols - 1, freeze.cols + 12)
	});
	const [fillPreview, setFillPreview] = useState(null);
	const drag = useRef(null);
	/** Which modifier `Mod` bindings mean here (Cmd on macOS); read once, the platform does not change. */
	const [platform] = useState(() => detectPlatform());
	const fr = freeze.rows;
	const fc = freeze.cols;
	const frozenH = fr * rh;
	const frozenW = lefts[fc] ?? 0;
	const totalW = lefts[cols] ?? 0;
	const bodyH = (rows - fr) * rh;
	const measure = useCallback(() => {
		const el = scroller.current;
		if (!el) return;
		const next = visibleWindow({
			scrollTop: el.scrollTop,
			scrollLeft: el.scrollLeft,
			width: el.clientWidth,
			height: el.clientHeight,
			rowHeight: rh,
			rows,
			lefts,
			freezeRows: fr,
			freezeCols: fc
		});
		setVp((prev) => sameViewport(prev, next) ? prev : next);
	}, [
		rh,
		rows,
		lefts,
		fr,
		fc
	]);
	useLayoutEffect(() => {
		measure();
		const el = scroller.current;
		if (!el) return;
		const ro = new ResizeObserver(measure);
		ro.observe(el);
		return () => ro.disconnect();
	}, [measure]);
	/** Scroll so a cell is fully visible beside the frozen panes. */
	const reveal = useCallback((addr) => {
		const el = scroller.current;
		if (!el) return;
		if (addr.row >= fr) {
			const top = (addr.row - fr) * rh;
			const viewH = el.clientHeight - 24 - frozenH;
			if (top < el.scrollTop) el.scrollTop = top;
			else if (top + rh > el.scrollTop + viewH) el.scrollTop = top + rh - viewH;
		}
		if (addr.col >= fc) {
			const left = (lefts[addr.col] ?? 0) - frozenW;
			const right = (lefts[addr.col + 1] ?? 0) - (el.clientWidth - 48);
			if (el.scrollLeft > left) el.scrollLeft = left;
			else if (el.scrollLeft < right) el.scrollLeft = right;
		}
	}, [
		fr,
		fc,
		rh,
		frozenH,
		frozenW,
		lefts
	]);
	useEffect(() => {
		api.current = {
			focus: () => scroller.current?.focus({ preventScroll: true }),
			reveal
		};
	}, [api, reveal]);
	useEffect(() => bindClipboard(document, store, () => document.activeElement === scroller.current), [store]);
	/** Which cell (and header strip) a viewport point is over; points outside clamp to the edge cells. */
	const hit = useCallback((clientX, clientY) => {
		const el = scroller.current;
		if (!el) return null;
		const rect = el.getBoundingClientRect();
		const vx = clientX - rect.left;
		const vy = clientY - rect.top;
		const x = vx - 48;
		const y = vy - 24;
		const row = y < frozenH ? Math.floor(y / rh) : fr + Math.floor((y - frozenH + el.scrollTop) / rh);
		const col = x < frozenW ? columnAt(lefts, Math.max(0, x)) : columnAt(lefts, x + el.scrollLeft);
		return {
			row: Math.max(0, Math.min(rows - 1, row)),
			col: Math.max(0, Math.min(cols - 1, col)),
			inHeader: vy < 24,
			inGutter: vx < 48
		};
	}, [
		frozenH,
		frozenW,
		fr,
		rh,
		lefts,
		rows,
		cols
	]);
	const autoScroll = (e) => {
		const el = scroller.current;
		if (!el) return;
		const rect = el.getBoundingClientRect();
		if (e.clientY > rect.top + el.clientHeight - AUTOSCROLL_EDGE) el.scrollTop += rh;
		else if (e.clientY < rect.top + 24 + frozenH + AUTOSCROLL_EDGE / 2 && el.scrollTop > 0) el.scrollTop -= rh;
		if (e.clientX > rect.left + el.clientWidth - AUTOSCROLL_EDGE) el.scrollLeft += 40;
		else if (e.clientX < rect.left + 48 + frozenW + AUTOSCROLL_EDGE / 2 && el.scrollLeft > 0) el.scrollLeft -= 40;
	};
	const onPointerDown = (e) => {
		const el = scroller.current;
		if (!el || e.button !== 0) return;
		if (e.target instanceof HTMLInputElement) return;
		const rect = el.getBoundingClientRect();
		if (e.clientX - rect.left >= el.clientWidth || e.clientY - rect.top >= el.clientHeight) return;
		const h = hit(e.clientX, e.clientY);
		if (!h) return;
		e.preventDefault();
		const add = e.ctrlKey || e.metaKey;
		const sel = store.getState().selection;
		if (store.getState().edit) {
			if (!h.inHeader && !h.inGutter && store.wantsReference()) {
				const base = store.getState().edit?.draft ?? "";
				store.insertReference(rangeOf(h, h));
				drag.current = {
					kind: "ref",
					base,
					anchor: h
				};
				startDrag();
				return;
			}
			store.commitEdit(null);
		}
		el.focus({ preventScroll: true });
		if (h.inHeader && h.inGutter) {
			store.selectAll();
			return;
		}
		if (h.inHeader) {
			const anchor = e.shiftKey ? sel.active.col : h.col;
			store.selectCols(anchor, h.col, { add });
			drag.current = {
				kind: "cols",
				anchor,
				add
			};
		} else if (h.inGutter) {
			const anchor = e.shiftKey ? sel.active.row : h.row;
			store.selectRows(anchor, h.row, { add });
			drag.current = {
				kind: "rows",
				anchor,
				add
			};
		} else {
			store.select(h, {
				extend: e.shiftKey,
				add
			});
			drag.current = { kind: "cells" };
		}
		startDrag();
	};
	const startDrag = () => {
		trackPointer((ev) => {
			const d = drag.current;
			const h = hit(ev.clientX, ev.clientY);
			if (!d || !h) return;
			autoScroll(ev);
			switch (d.kind) {
				case "cells":
					store.select(h, { extend: true });
					return;
				case "cols":
					store.selectCols(d.anchor, h.col, { add: d.add && store.getState().selection.ranges.length > 1 });
					return;
				case "rows":
					store.selectRows(d.anchor, h.row, { add: d.add && store.getState().selection.ranges.length > 1 });
					return;
				case "ref":
					store.setDraft(d.base + rangeName(rangeOf(d.anchor, h)));
					return;
			}
		}, () => {
			drag.current = null;
		});
	};
	const onDoubleClick = (e) => {
		if (e.target instanceof HTMLInputElement) return;
		const h = hit(e.clientX, e.clientY);
		if (!h || h.inHeader || h.inGutter) return;
		store.startEdit("edit");
	};
	const onFillDown = (e) => {
		e.stopPropagation();
		e.preventDefault();
		const source = store.currentRange();
		let last = null;
		trackPointer((ev) => {
			const h = hit(ev.clientX, ev.clientY);
			if (!h) return;
			autoScroll(ev);
			last = fillTarget(source, h);
			setFillPreview(last);
		}, () => {
			setFillPreview(null);
			if (last) store.fill(last.range, last.direction);
			scroller.current?.focus({ preventScroll: true });
		});
	};
	const onResizeDown = (col) => (e) => {
		e.stopPropagation();
		e.preventDefault();
		const startX = e.clientX;
		const startW = store.getState().colWidths[col] ?? 0;
		trackPointer((ev) => store.resizeColumn(col, startW + ev.clientX - startX));
	};
	const autoFit = (col) => {
		const extent = store.engine.extent();
		let widest = measureText(colName(col), true);
		for (let row = 0; row < extent.rows; row++) {
			const d = store.display(row, col);
			if (d.text) widest = Math.max(widest, measureText(d.text, d.bold));
		}
		store.resizeColumn(col, widest + AUTOFIT_PADDING);
	};
	const onKeyDown = (e) => {
		if (e.target !== e.currentTarget) return;
		const pageRows = Math.max(1, Math.floor(((scroller.current?.clientHeight ?? 400) - 24 - frozenH) / rh) - 1);
		if (keymap(strokeFromEvent(e.nativeEvent), store, {
			pageRows,
			reveal,
			platform
		})) e.preventDefault();
	};
	const current = selection.ranges[selection.ranges.length - 1] ?? rangeOf(selection.active, selection.active);
	const single = selection.ranges.length === 1 && current.r0 === current.r1 && current.c0 === current.c1;
	const isSelected = (row, col) => !single && selection.ranges.some((r) => inRange(r, row, col));
	const rowSelected = (row) => selection.ranges.some((r) => row >= r.r0 && row <= r.r1);
	const colSelected = (col) => selection.ranges.some((r) => col >= r.c0 && col <= r.c1);
	const cellId = (row, col) => `${gridId}-r${row}c${col}`;
	const editingInCell = edit?.origin === "cell";
	const outlines = [];
	if (!single) outlines.push({
		key: "sel",
		range: current,
		className: "border-2 border-primary"
	});
	if (clipRange) outlines.push({
		key: "clip",
		range: clipRange,
		className: "border-2 border-dashed border-primary"
	});
	if (fillPreview) outlines.push({
		key: "fill",
		range: fillPreview.range,
		className: "border border-dashed border-foreground/60"
	});
	if (edit && edit.draft.startsWith("=")) {
		const spans = refSpans(edit.draft);
		let n = 0;
		for (let i = 0; i < spans.length; i++) {
			const span = spans[i];
			if (!span) continue;
			const next = spans[i + 1];
			const joined = next && edit.draft.charAt(span.end) === ":" && next.start === span.end + 1;
			const color = REF_COLORS[n % REF_COLORS.length];
			outlines.push({
				key: `ref${n}`,
				range: rangeOf(span.ref, joined ? next.ref : span.ref),
				className: "border-2 border-dashed",
				style: {
					borderColor: color,
					background: `${color}14`
				}
			});
			n++;
			if (joined) i++;
		}
	}
	const x = (col) => 48 + (lefts[col] ?? 0);
	/** The cells, overlays, fill handle and editor of one pane (a band × the frozen or scrolling columns). */
	const pane = (rowList, colList, yOf, rowSpan, colSpan, withGutter) => {
		const cells = [];
		for (const row of rowList) {
			const rowCells = [];
			if (withGutter) rowCells.push(/* @__PURE__ */ jsx("div", {
				role: "rowheader",
				"aria-colindex": 1,
				"data-selected": rowSelected(row) || void 0,
				className: cn("absolute flex items-center justify-end border-r border-b border-border pr-1.5 font-mono text-[11px] text-muted-foreground tabular-nums", rowSelected(row) ? `${HEADER_SELECTED_BG} font-semibold text-foreground` : HEADER_BG, classNames?.rowHeader),
				style: {
					left: 0,
					top: yOf(row),
					width: 48,
					height: rh
				},
				children: row + 1
			}, "h"));
			for (let i = 0; i < colList.length; i++) {
				const col = colList[i] ?? 0;
				const isActive = row === selection.active.row && col === selection.active.col;
				const d = store.display(row, col);
				const text = isActive && edit && !editingInCell ? edit.draft : d.text;
				const slot = renderCell && !(isActive && editingInCell) ? renderCell({
					row,
					col,
					text,
					display: d
				}) : null;
				let spill = 0;
				if (text !== "" && d.align === "left" && !(isActive && editingInCell)) for (let j = i + 1; j < colList.length && j <= i + MAX_SPILL_COLS; j++) {
					const next = colList[j] ?? 0;
					if (store.engine.hasData(row, next)) break;
					spill += state.colWidths[next] ?? 0;
				}
				rowCells.push(/* @__PURE__ */ jsx(Cell, {
					id: cellId(row, col),
					row,
					col,
					left: x(col),
					top: yOf(row),
					width: state.colWidths[col] ?? 0,
					height: rh,
					text: isActive && editingInCell ? "" : text,
					align: d.align,
					bold: d.bold,
					italic: d.italic,
					error: d.error,
					selected: isSelected(row, col),
					active: isActive,
					spill: slot === null || slot === void 0 ? spill : 0,
					content: slot ?? null,
					className: classNames?.cell
				}, col));
			}
			cells.push(/* @__PURE__ */ jsx("div", {
				role: "row",
				"aria-rowindex": row + 2,
				className: "contents",
				children: rowCells
			}, row));
		}
		const clip = (r) => {
			const r0 = Math.max(r.r0, rowSpan[0]);
			const r1 = Math.min(r.r1, rowSpan[1]);
			const c0 = Math.max(r.c0, colSpan[0]);
			const c1 = Math.min(r.c1, colSpan[1]);
			return r0 > r1 || c0 > c1 ? null : {
				r0,
				r1,
				c0,
				c1
			};
		};
		const overlays = outlines.flatMap((o) => {
			const c = clip(o.range);
			if (!c) return [];
			return [/* @__PURE__ */ jsx("div", {
				"aria-hidden": true,
				className: cn("pointer-events-none absolute z-[5]", o.className, c.r0 !== o.range.r0 && "border-t-0", c.r1 !== o.range.r1 && "border-b-0", c.c0 !== o.range.c0 && "border-l-0", c.c1 !== o.range.c1 && "border-r-0"),
				style: {
					...o.style,
					left: x(c.c0) - 1,
					top: yOf(c.r0) - 1,
					width: x(c.c1 + 1) - x(c.c0) + 1,
					height: (c.r1 - c.r0 + 1) * rh + 1
				}
			}, o.key)];
		});
		const handleCorner = {
			row: current.r1,
			col: current.c1
		};
		const showHandle = !edit && handleCorner.row >= rowSpan[0] && handleCorner.row <= rowSpan[1] && handleCorner.col >= colSpan[0] && handleCorner.col <= colSpan[1];
		const a = selection.active;
		const showEditor = editingInCell && edit && a.row >= rowSpan[0] && a.row <= rowSpan[1] && a.col >= colSpan[0] && a.col <= colSpan[1];
		return /* @__PURE__ */ jsxs(Fragment, { children: [
			cells,
			overlays,
			showHandle ? /* @__PURE__ */ jsx("div", {
				"data-testid": "fill-handle",
				"aria-hidden": true,
				onPointerDown: onFillDown,
				className: cn("absolute z-[6] size-[7px] cursor-crosshair border border-background bg-primary", classNames?.fillHandle),
				style: {
					left: x(handleCorner.col + 1) - 4,
					top: yOf(handleCorner.row) + rh - 4
				}
			}) : null,
			showEditor && edit ? /* @__PURE__ */ jsx(CellEditor, {
				store,
				className: classNames?.editor,
				left: x(a.col) - 1,
				top: yOf(a.row) - 1,
				minWidth: (state.colWidths[a.col] ?? 0) + 1,
				height: rh + 1,
				draft: edit.draft,
				onDone: (addr) => {
					api.current?.focus();
					if (addr) reveal(addr);
				}
			}) : null
		] });
	};
	const frozenRowList = range(0, fr - 1);
	const bodyRowList = range(vp.r0, vp.r1);
	const leftColList = range(0, fc - 1);
	const mainColList = range(vp.c0, vp.c1);
	const frozenY = (row) => row * rh;
	const bodyY = (row) => (row - fr) * rh;
	const leftWidth = 48 + frozenW;
	const header = (colList) => colList.map((col) => /* @__PURE__ */ jsxs("div", {
		role: "columnheader",
		"aria-colindex": col + 2,
		"data-selected": colSelected(col) || void 0,
		className: cn("absolute flex items-center justify-center border-r border-b border-border text-[11px] font-medium text-muted-foreground", colSelected(col) ? `${HEADER_SELECTED_BG} font-semibold text-foreground` : HEADER_BG, classNames?.columnHeader),
		style: {
			left: x(col),
			top: 0,
			width: state.colWidths[col] ?? 0,
			height: 24
		},
		children: [colName(col), /* @__PURE__ */ jsx("div", {
			"data-testid": `resize-${colName(col)}`,
			"aria-hidden": true,
			onPointerDown: onResizeDown(col),
			onDoubleClick: (e) => {
				e.stopPropagation();
				autoFit(col);
			},
			className: "absolute top-0 -right-[3px] z-[1] h-full w-[6px] cursor-col-resize hover:bg-primary/50"
		})]
	}, col));
	return /* @__PURE__ */ jsx("div", {
		ref: scroller,
		role: "grid",
		"aria-label": label,
		"aria-rowcount": rows + 1,
		"aria-colcount": cols + 1,
		"aria-multiselectable": true,
		"aria-activedescendant": cellId(selection.active.row, selection.active.col),
		tabIndex: 0,
		"data-testid": "spreadsheet-grid",
		"data-editing": edit ? edit.origin : void 0,
		onScroll: measure,
		onPointerDown,
		onDoubleClick,
		onKeyDown,
		className: cn("relative overflow-auto overscroll-contain bg-background outline-none select-none focus-visible:ring-2 focus-visible:ring-ring/60 focus-visible:ring-inset", className),
		children: /* @__PURE__ */ jsxs("div", {
			className: "relative",
			style: {
				width: 48 + totalW,
				height: 24 + rows * rh
			},
			children: [
				/* @__PURE__ */ jsxs("div", {
					role: "row",
					"aria-rowindex": 1,
					className: "sticky top-0 z-30",
					style: {
						height: 24,
						width: 48 + totalW
					},
					children: [/* @__PURE__ */ jsx("div", {
						className: "absolute inset-0",
						children: header(mainColList)
					}), /* @__PURE__ */ jsxs("div", {
						className: cn("sticky left-0 z-10", fc > 0 && "shadow-[1px_0_0_var(--border-strong)]"),
						style: {
							width: leftWidth,
							height: 24
						},
						children: [/* @__PURE__ */ jsx("div", {
							"aria-hidden": true,
							className: cn("absolute top-0 left-0 border-r border-b border-border", HEADER_BG),
							style: {
								width: 48,
								height: 24
							}
						}), header(leftColList)]
					})]
				}),
				fr > 0 ? /* @__PURE__ */ jsxs("div", {
					className: "sticky z-20 shadow-[0_1px_0_var(--border-strong)]",
					style: {
						top: 24,
						height: frozenH,
						width: 48 + totalW
					},
					children: [/* @__PURE__ */ jsx("div", {
						className: "absolute inset-0",
						children: pane(frozenRowList, mainColList, frozenY, [0, fr - 1], [fc, cols - 1], false)
					}), /* @__PURE__ */ jsx("div", {
						className: cn("sticky left-0 z-10", fc > 0 && "shadow-[1px_0_0_var(--border-strong)]"),
						style: {
							width: leftWidth,
							height: frozenH
						},
						children: pane(frozenRowList, leftColList, frozenY, [0, fr - 1], [0, fc - 1], true)
					})]
				}) : null,
				/* @__PURE__ */ jsxs("div", {
					className: "relative",
					style: {
						height: bodyH,
						width: 48 + totalW
					},
					children: [/* @__PURE__ */ jsx("div", {
						className: "absolute inset-0",
						children: pane(bodyRowList, mainColList, bodyY, [fr, rows - 1], [fc, cols - 1], false)
					}), /* @__PURE__ */ jsx("div", {
						className: cn("sticky left-0 z-10", fc > 0 && "shadow-[1px_0_0_var(--border-strong)]"),
						style: {
							width: leftWidth,
							height: bodyH
						},
						children: pane(bodyRowList, leftColList, bodyY, [fr, rows - 1], [0, fc - 1], true)
					})]
				})
			]
		})
	});
}
/** The in-cell editor: grows with its text, commits on Enter / Tab / arrows (enter mode), cancels on Escape. */
function CellEditor({ store, className, left, top, minWidth, height, draft, onDone }) {
	const ref = useRef(null);
	useLayoutEffect(() => {
		const el = ref.current;
		if (!el) return;
		el.focus({ preventScroll: true });
		el.setSelectionRange(el.value.length, el.value.length);
	}, []);
	const commit = (direction, fillSelection = false) => {
		store.commitEdit(direction, { fillSelection });
		onDone(store.getState().selection.active);
	};
	const onKeyDown = (e) => {
		const st = store.getState();
		switch (e.key) {
			case "Enter":
				e.preventDefault();
				return commit(e.shiftKey ? "up" : "down", e.ctrlKey || e.metaKey);
			case "Tab":
				e.preventDefault();
				return commit(e.shiftKey ? "left" : "right");
			case "Escape":
				e.preventDefault();
				store.cancelEdit();
				return onDone(null);
			case "ArrowDown":
			case "ArrowUp":
			case "ArrowLeft":
			case "ArrowRight":
				if (st.edit?.mode === "enter" && !store.wantsReference()) {
					e.preventDefault();
					const dir = e.key === "ArrowDown" ? "down" : e.key === "ArrowUp" ? "up" : e.key === "ArrowLeft" ? "left" : "right";
					return commit(dir);
				}
				return;
		}
	};
	return /* @__PURE__ */ jsx(Input, {
		ref,
		"aria-label": "Cell editor",
		"data-testid": "cell-editor",
		value: draft,
		onChange: (e) => store.setDraft(e.target.value, "cell"),
		onKeyDown,
		spellCheck: false,
		autoComplete: "off",
		className: cn("absolute z-20 w-auto rounded-none border-2 border-primary bg-background px-1.5 py-0 text-[13px] text-foreground shadow-md [field-sizing:content] focus-visible:border-primary focus-visible:ring-0 md:text-[13px] dark:bg-background", className),
		style: {
			left,
			top,
			minWidth,
			height,
			maxWidth: 480
		}
	});
}
//#endregion
export { SpreadsheetGrid };
