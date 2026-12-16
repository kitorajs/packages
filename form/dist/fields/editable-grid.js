"use client";
import { parseNumberInput } from "../core/number.js";
import { useFormStore } from "../react/context.js";
import { useMessages } from "../react/messages.js";
import { useFocusRegion } from "../react/hooks.js";
import { OptionSelect } from "./option-select.js";
import { useOverlaySurface } from "./overlay.js";
import { SheetSelect } from "./sheet-select.js";
import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { cn } from "@kitora/ui/utils";
import { TruncatedText } from "@kitora/ui/truncate";
import { Input } from "@kitora/ui/input";
import { Checkbox } from "@kitora/ui/checkbox";
import { Plus } from "lucide-react";
import { buttonVariants } from "@kitora/ui/button";
import { IconName } from "@kitora/ui/icon-name";
import { useVirtualizer } from "@tanstack/react-virtual";
//#region src/fields/editable-grid.tsx
/** Built-in cell editors. Any other editor is a component (`editor: MyEditor`). */
const GRID_EDITORS = [
	"text",
	"number",
	"select"
];
/** Grid layout defaults in px: column width, row height (also the virtualizer's estimate) and viewport height. */
const GRID_DEFAULT_COL_WIDTH = 140;
/** Default row height of an `EditableGrid` in px. */
const GRID_DEFAULT_ROW_HEIGHT = 32;
/** Default body scroll height of an `EditableGrid` in px. */
const GRID_DEFAULT_HEIGHT = 360;
/** Rows rendered beyond the viewport on each side. */
const GRID_OVERSCAN = 8;
const SELECT_COL_WIDTH = 36;
const ROW_NUM_WIDTH = 44;
/** Rows a PageUp/PageDown moves when the viewport height is unknown (jsdom). */
const FALLBACK_PAGE_ROWS = 10;
/** Paste text: rows by newline, cells by tab (the clipboard format of every spreadsheet). */
const PASTE_ROW_SEP = /\r?\n/;
const PASTE_CELL_SEP = "	";
/** Coerce pasted / typed text into a column's value type. */
function coerceCell(column, text) {
	if (column.editor === "number") return parseNumberInput(text);
	if (column.editor === "select" && column.options) {
		const hit = column.options.find((o) => o.value === text || typeof o.label === "string" && o.label.toLowerCase() === text.trim().toLowerCase());
		return hit ? hit.value : text;
	}
	return text;
}
function displayOf(column, value) {
	if (column.format) return column.format(value);
	if (value === void 0 || value === null) return "";
	if (column.options) return column.options.find((o) => o.value === value)?.label ?? String(value);
	return String(value);
}
/** One cell's record (value + error), re-rendering only when that path changes. */
function useCell(store, path) {
	const subscribe = useCallback((cb) => store.subscribe(path, cb), [store, path]);
	const get = useCallback(() => store.getState(path), [store, path]);
	const rec = useSyncExternalStore(subscribe, get, get);
	return {
		value: rec.value,
		error: rec.error
	};
}
/** Ids of the array's rows; changes only on add / remove / move / replace. */
function useRowIds(store, name) {
	const subscribe = useCallback((cb) => store.onEvent(() => cb()), [store]);
	const key = useCallback(() => store.array(name).rows().map((r) => r.id).join("|"), [store, name]);
	const ids = useSyncExternalStore(subscribe, key, key);
	return useMemo(() => ids === "" ? [] : ids.split("|"), [ids]);
}
function GridCell({ store, path, column, pos, active, edit, gridId, onActivate, onEdit, onDone }) {
	const { value, error } = useCell(store, path);
	const ref = useRef(null);
	const editing = edit !== null;
	useEffect(() => {
		const el = ref.current;
		if (active && !editing && el && document.activeElement !== el && el.closest("[role=grid]")?.contains(document.activeElement)) el.focus();
	}, [active, editing]);
	const errId = error ? `${gridId}-err-${pos.row}-${pos.col}` : void 0;
	const write = (v) => store.setValue(path, v, { origin: "user" });
	const commit = (move) => {
		store.markTouched(path);
		onDone(move);
	};
	const cancel = () => {
		write(edit?.before);
		onDone("none");
	};
	const numeric = column.numeric ?? column.editor === "number";
	const surface = useOverlaySurface();
	const Custom = typeof column.editor === "function" ? column.editor : null;
	let editor = null;
	if (edit && Custom) editor = /* @__PURE__ */ jsx(Custom, {
		value,
		onChange: write,
		commit: () => commit("none"),
		cancel,
		column
	});
	else if (edit && column.editor === "select" && surface === "sheet") editor = /* @__PURE__ */ jsx(SheetSelect, {
		id: `${gridId}-edit-${pos.row}-${pos.col}`,
		ariaLabel: column.header,
		className: "h-full w-full rounded-none border-0",
		defaultOpen: true,
		value: typeof value === "string" ? value : void 0,
		options: column.options ?? [],
		onChange: (v) => {
			write(v);
			commit("none");
		},
		onOpenChange: (open) => open ? void 0 : onDone("none"),
		title: column.header
	});
	else if (edit && column.editor === "select") editor = /* @__PURE__ */ jsx(OptionSelect, {
		defaultOpen: true,
		"aria-label": column.header,
		options: column.options ?? [],
		value: typeof value === "string" ? value : void 0,
		onChange: (v) => {
			write(v);
			commit("none");
		},
		onOpenChange: (open) => open ? void 0 : onDone("none"),
		className: "h-full w-full rounded-none border-0"
	});
	else if (edit) editor = /* @__PURE__ */ jsx("input", {
		autoFocus: true,
		"aria-label": column.header,
		inputMode: numeric ? "decimal" : void 0,
		defaultValue: edit.seed ?? (value === void 0 || value === null ? "" : String(value)),
		className: cn("h-full w-full bg-background px-2 text-[13px] outline-none ring-2 ring-primary ring-inset", numeric && "text-end tabular-nums"),
		onFocus: (e) => edit.seed === void 0 ? e.currentTarget.select() : void 0,
		onChange: (e) => write(coerceCell(column, e.target.value)),
		onKeyDown: (e) => {
			e.stopPropagation();
			if (e.key === "Enter") {
				e.preventDefault();
				commit("down");
			} else if (e.key === "Tab") {
				e.preventDefault();
				commit("right");
			} else if (e.key === "Escape") {
				e.preventDefault();
				cancel();
			}
		},
		onBlur: () => commit("none")
	});
	return /* @__PURE__ */ jsx(IconName, {
		label: error,
		hint: true,
		children: /* @__PURE__ */ jsxs("div", {
			ref,
			role: "gridcell",
			"aria-colindex": pos.col + 2,
			"aria-selected": active,
			"aria-invalid": error ? true : void 0,
			"aria-describedby": errId,
			tabIndex: active ? 0 : -1,
			"data-cell": `${pos.row}:${pos.col}`,
			className: cn("relative flex h-full shrink-0 items-center overflow-hidden border-e border-border text-[13px] outline-none", !editing && "px-2", numeric && "justify-end tabular-nums", active && !editing && "ring-2 ring-primary ring-inset", error && "bg-destructive/10", column.readOnly && "text-muted-foreground"),
			style: { width: column.width ?? 140 },
			onMouseDown: () => onActivate(pos),
			onDoubleClick: () => column.readOnly ? void 0 : onEdit(pos),
			children: [editing ? editor : /* @__PURE__ */ jsx(TruncatedText, {
				measure: "rest",
				children: displayOf(column, value)
			}), errId ? /* @__PURE__ */ jsx("span", {
				id: errId,
				className: "sr-only",
				children: error
			}) : null]
		})
	});
}
/** Frames to wait for a scrolled-to row to render before giving up on focusing it. */
const REVEAL_FRAMES = 10;
/** Resolve the cell element once the virtualizer has rendered its row (or null after {@link REVEAL_FRAMES}). */
function waitForCell(scroller, p) {
	const find = () => scroller?.querySelector(`[data-cell="${p.row}:${p.col}"]`) ?? null;
	return new Promise((resolve) => {
		let frames = 0;
		const tick = () => {
			const el = find();
			if (el || frames++ >= REVEAL_FRAMES || typeof requestAnimationFrame === "undefined") resolve(el);
			else requestAnimationFrame(tick);
		};
		tick();
	});
}
/** A printable character starts an edit with that character (spreadsheet behaviour). */
const isPrintable = (e) => e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey;
/** A virtualized, spreadsheet-style editor for an array field, with keyboard navigation, paste from spreadsheets, per-cell errors and bulk edit. */
function EditableGrid({ name, columns, height = 360, rowHeight = 32, newRow, bulkEdit = false, label }) {
	const msg = useMessages();
	const surface = useOverlaySurface();
	const store = useFormStore();
	const ids = useRowIds(store, name);
	const gridId = useId();
	const scroller = useRef(null);
	const [active, setActive] = useState({
		row: 0,
		col: 0
	});
	const [edit, setEdit] = useState(null);
	const [selected, setSelected] = useState(/* @__PURE__ */ new Set());
	const [bulkCol, setBulkCol] = useState(columns[0]?.key ?? "");
	const [bulkValue, setBulkValue] = useState("");
	const virt = useVirtualizer({
		count: ids.length,
		getScrollElement: () => scroller.current,
		estimateSize: () => rowHeight,
		overscan: 8,
		scrollMargin: rowHeight
	});
	const cellPath = (row, col) => `${name}.${row}.${columns[col].key}`;
	const totalWidth = columns.reduce((w, c) => w + (c.width ?? 140), ROW_NUM_WIDTH + (bulkEdit ? SELECT_COL_WIDTH : 0));
	const makeRow = () => newRow?.() ?? Object.fromEntries(columns.map((c) => [c.key, void 0]));
	const readErrorsKey = useCallback(() => store.getIssues().filter((i) => i.path.startsWith(`${name}.`)).map((i) => i.path).join("|"), [store, name]);
	const errorsKey = useSyncExternalStore(useCallback((cb) => store.onEvent(() => cb()), [store]), readErrorsKey, readErrorsKey);
	const errorPaths = errorsKey === "" ? [] : errorsKey.split("|");
	const clamp = (p) => ({
		row: Math.max(0, Math.min(ids.length - 1, p.row)),
		col: Math.max(0, Math.min(columns.length - 1, p.col))
	});
	const go = (p) => {
		const next = clamp(p);
		setActive(next);
		virt.scrollToIndex(next.row, { align: "auto" });
	};
	const startEdit = (p, seed) => {
		const column = columns[p.col];
		if (!column || column.readOnly) return;
		const path = cellPath(p.row, p.col);
		const before = store.getValue(path);
		if (seed !== void 0) store.setValue(path, coerceCell(column, seed), { origin: "user" });
		setActive(p);
		setEdit({
			pos: p,
			before,
			seed
		});
	};
	const focusCell = (p) => {
		queueMicrotask(() => scroller.current?.querySelector(`[data-cell="${p.row}:${p.col}"]`)?.focus());
	};
	const done = (move) => {
		const at = edit?.pos ?? active;
		setEdit(null);
		const next = clamp(move === "down" ? {
			row: at.row + 1,
			col: at.col
		} : move === "right" ? {
			row: at.row,
			col: at.col + 1
		} : at);
		go(next);
		focusCell(next);
	};
	function onKeyDown(e) {
		if (edit) return;
		const page = Math.max(1, Math.floor((scroller.current?.clientHeight ?? 0) / rowHeight)) || FALLBACK_PAGE_ROWS;
		const ctrl = e.ctrlKey || e.metaKey;
		const forward = scroller.current && getComputedStyle(scroller.current).direction === "rtl" ? -1 : 1;
		const to = {
			ArrowDown: {
				row: active.row + 1,
				col: active.col
			},
			ArrowUp: {
				row: active.row - 1,
				col: active.col
			},
			ArrowRight: {
				row: active.row,
				col: active.col + forward
			},
			ArrowLeft: {
				row: active.row,
				col: active.col - forward
			},
			Home: ctrl ? {
				row: 0,
				col: 0
			} : {
				row: active.row,
				col: 0
			},
			End: ctrl ? {
				row: ids.length - 1,
				col: columns.length - 1
			} : {
				row: active.row,
				col: columns.length - 1
			},
			PageDown: {
				row: active.row + page,
				col: active.col
			},
			PageUp: {
				row: active.row - page,
				col: active.col
			}
		}[e.key];
		if (to) {
			e.preventDefault();
			go(to);
		} else if (e.key === "Enter" || e.key === "F2") {
			e.preventDefault();
			startEdit(active);
		} else if (e.key === "Delete" || e.key === "Backspace") {
			e.preventDefault();
			if (!columns[active.col]?.readOnly) store.setValue(cellPath(active.row, active.col), columns[active.col].editor === "number" ? void 0 : "", { origin: "user" });
		} else if (isPrintable(e) && columns[active.col]?.editor !== "select") {
			e.preventDefault();
			startEdit(active, e.key);
		}
	}
	function onPaste(e) {
		if (edit) return;
		const text = e.clipboardData.getData("text/plain");
		if (!text) return;
		e.preventDefault();
		const matrix = text.replace(/\r?\n$/, "").split(PASTE_ROW_SEP).map((line) => line.split(PASTE_CELL_SEP));
		const arr = store.array(name);
		store.batch(() => {
			matrix.forEach((cells, dr) => {
				const row = active.row + dr;
				if (row >= arr.rows().length) arr.append(makeRow());
				cells.forEach((cell, dc) => {
					const col = active.col + dc;
					const column = columns[col];
					if (!column || column.readOnly) return;
					store.setValue(cellPath(row, col), coerceCell(column, cell), { origin: "user" });
				});
			});
		}, { origin: "user" });
	}
	/** `<name>.<index>.<key…>` → the cell (a nested key maps to its column's top-level key); null when not a cell of this grid. */
	const cellOf = (path) => {
		if (!path.startsWith(`${name}.`)) return null;
		const [index, key] = path.slice(name.length + 1).split(".");
		const row = Number(index);
		if (!Number.isInteger(row)) return null;
		return clamp({
			row,
			col: Math.max(0, columns.findIndex((c) => c.key === key))
		});
	};
	const firstError = () => {
		const p = errorPaths[0] === void 0 ? null : cellOf(errorPaths[0]);
		if (!p) return;
		go(p);
		focusCell(p);
	};
	useFocusRegion({
		rank: (path) => {
			const p = cellOf(path);
			return p ? p.row * columns.length + p.col : void 0;
		},
		anchor: () => scroller.current,
		reveal: async (path) => {
			const p = cellOf(path);
			if (!p) return false;
			go(p);
			const cell = await waitForCell(scroller.current, p);
			cell?.focus();
			return cell !== null;
		}
	});
	const applyBulk = () => {
		const column = columns.find((c) => c.key === bulkCol);
		if (!column || selected.size === 0) return;
		const v = coerceCell(column, bulkValue);
		const chosen = new Set(store.array(name).rows().filter((r) => selected.has(r.id)).map((r) => r.index));
		store.array(name).updateAll((row, i) => chosen.has(i) && typeof row === "object" && row !== null ? {
			...row,
			[bulkCol]: v
		} : row);
	};
	const items = virt.getVirtualItems();
	const rendered = items.length > 0 || ids.length === 0 ? items : ids.slice(0, 20).map((_, index) => ({
		index,
		start: (index + 1) * rowHeight,
		key: index
	}));
	return /* @__PURE__ */ jsxs("div", {
		className: "flex flex-col gap-1.5",
		children: [
			/* @__PURE__ */ jsxs("div", {
				className: "flex flex-wrap items-center gap-2 text-xs",
				children: [
					/* @__PURE__ */ jsx("span", {
						className: "tabular-nums text-muted-foreground",
						children: msg.t("grid.rows", { n: ids.length })
					}),
					errorPaths.length ? /* @__PURE__ */ jsx("button", {
						type: "button",
						className: "text-destructive underline underline-offset-2",
						onClick: firstError,
						children: msg.t("grid.errors", { n: errorPaths.length })
					}) : null,
					bulkEdit && selected.size ? /* @__PURE__ */ jsxs("span", {
						className: "ms-auto inline-flex items-center gap-1.5",
						role: "group",
						"aria-label": msg.t("grid.bulkEdit"),
						children: [
							/* @__PURE__ */ jsx("span", {
								className: "text-muted-foreground",
								children: msg.t("grid.selectedSet", { n: selected.size })
							}),
							surface === "sheet" ? /* @__PURE__ */ jsx(SheetSelect, {
								id: `${gridId}-bulk-col`,
								ariaLabel: msg.t("grid.column"),
								className: "w-28",
								value: bulkCol,
								options: columns.filter((c) => !c.readOnly).map((c) => ({
									value: c.key,
									label: c.header
								})),
								onChange: setBulkCol,
								title: msg.t("grid.column")
							}) : /* @__PURE__ */ jsx(OptionSelect, {
								"aria-label": msg.t("grid.column"),
								options: columns.filter((c) => !c.readOnly).map((c) => ({
									value: c.key,
									label: c.header
								})),
								value: bulkCol,
								onChange: setBulkCol,
								className: "h-7 w-28 text-[13px]"
							}),
							/* @__PURE__ */ jsx(Input, {
								"aria-label": msg.t("grid.value"),
								value: bulkValue,
								onChange: (e) => setBulkValue(e.target.value),
								className: "h-7 w-24"
							}),
							/* @__PURE__ */ jsx("button", {
								type: "button",
								className: buttonVariants({ size: "sm" }),
								onClick: applyBulk,
								children: msg.t("action.apply")
							})
						]
					}) : null
				]
			}),
			/* @__PURE__ */ jsx("div", {
				role: "grid",
				"aria-label": label,
				"aria-rowcount": ids.length + 1,
				"aria-colcount": columns.length + 1,
				"aria-multiselectable": bulkEdit || void 0,
				tabIndex: -1,
				className: "w-fit max-w-full overflow-hidden rounded-lg border border-border outline-none",
				onKeyDown,
				onPaste,
				children: /* @__PURE__ */ jsxs("div", {
					ref: scroller,
					className: "relative overflow-auto",
					style: { height },
					children: [/* @__PURE__ */ jsxs("div", {
						role: "row",
						"aria-rowindex": 1,
						className: "sticky top-0 z-10 flex border-b border-border bg-muted text-xs font-medium text-muted-foreground",
						style: {
							width: totalWidth,
							height: rowHeight
						},
						children: [
							bulkEdit ? /* @__PURE__ */ jsx("div", {
								role: "columnheader",
								className: "flex shrink-0 items-center justify-center border-e border-border",
								style: { width: SELECT_COL_WIDTH },
								children: /* @__PURE__ */ jsx("span", {
									className: "sr-only",
									children: msg.t("grid.select")
								})
							}) : null,
							/* @__PURE__ */ jsx("div", {
								role: "columnheader",
								"aria-colindex": 1,
								className: "flex shrink-0 items-center justify-end border-e border-border px-2",
								style: { width: ROW_NUM_WIDTH },
								children: "#"
							}),
							columns.map((c, i) => /* @__PURE__ */ jsxs("div", {
								role: "columnheader",
								"aria-colindex": i + 2,
								className: cn("flex shrink-0 items-center border-e border-border px-2", (c.numeric ?? c.editor === "number") && "justify-end"),
								style: { width: c.width ?? 140 },
								children: [c.header, c.readOnly ? /* @__PURE__ */ jsx("span", {
									className: "sr-only",
									children: msg.t("grid.readOnly")
								}) : null]
							}, c.key))
						]
					}), /* @__PURE__ */ jsx("div", {
						className: "relative",
						style: {
							height: ids.length * rowHeight,
							width: totalWidth
						},
						children: rendered.map((v) => {
							const id = ids[v.index];
							return /* @__PURE__ */ jsxs("div", {
								role: "row",
								"aria-rowindex": v.index + 2,
								"aria-selected": bulkEdit ? selected.has(id) : void 0,
								className: "absolute start-0 flex border-b border-border bg-background",
								style: {
									top: v.start - rowHeight,
									height: rowHeight,
									width: totalWidth
								},
								children: [
									bulkEdit ? /* @__PURE__ */ jsx("div", {
										role: "gridcell",
										className: "flex shrink-0 items-center justify-center border-e border-border",
										style: { width: SELECT_COL_WIDTH },
										children: /* @__PURE__ */ jsx(Checkbox, {
											"aria-label": msg.t("grid.selectRow", { n: v.index + 1 }),
											checked: selected.has(id),
											onCheckedChange: (c) => setSelected((cur) => {
												const next = new Set(cur);
												if (c) next.add(id);
												else next.delete(id);
												return next;
											})
										})
									}) : null,
									/* @__PURE__ */ jsx("div", {
										role: "rowheader",
										"aria-colindex": 1,
										className: "flex shrink-0 items-center justify-end border-e border-border px-2 text-xs tabular-nums text-muted-foreground",
										style: { width: ROW_NUM_WIDTH },
										children: v.index + 1
									}),
									columns.map((c, ci) => {
										const pos = {
											row: v.index,
											col: ci
										};
										const isEdit = edit !== null && edit.pos.row === v.index && edit.pos.col === ci;
										return /* @__PURE__ */ jsx(GridCell, {
											store,
											path: cellPath(v.index, ci),
											column: c,
											pos,
											active: active.row === v.index && active.col === ci,
											edit: isEdit && edit ? {
												before: edit.before,
												seed: edit.seed
											} : null,
											gridId,
											onActivate: setActive,
											onEdit: (p) => startEdit(p),
											onDone: done
										}, c.key);
									})
								]
							}, id);
						})
					})]
				})
			}),
			/* @__PURE__ */ jsxs("button", {
				type: "button",
				className: cn(buttonVariants({
					variant: "outline",
					size: "sm"
				}), "self-start"),
				onClick: () => store.array(name).append(makeRow()),
				children: [/* @__PURE__ */ jsx(Plus, {}), msg.t("grid.addRow")]
			})
		]
	});
}
//#endregion
export { EditableGrid, GRID_DEFAULT_COL_WIDTH, GRID_DEFAULT_HEIGHT, GRID_DEFAULT_ROW_HEIGHT, GRID_EDITORS, GRID_OVERSCAN, coerceCell };
