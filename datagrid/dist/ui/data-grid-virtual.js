"use client";
import { pasteWriter } from "../state/edit-history.js";
import { resolveDataGridMessages } from "../messages.js";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import { COLUMN_DESCRIPTION_LABEL_CLASS, ColumnDescriptionTip, ColumnDescriptions, columnDescriptionId, hasDescription, headerDescriptions } from "./column-description.js";
import { BODY_TRUNCATED_TEXT, EditHintIdProvider, EditHintTipProvider, useDataGridEditHint, useDataGridEditHintSetting } from "./edit-hint.js";
import { EditableCell, canEditCell } from "./editable-cell.js";
import { columnGroupRows } from "./column-groups.js";
import { COLUMN_ALIGN_CLASS } from "./pin.js";
import { HEAD_RULE, HEAD_WEIGHT, ROW_RULE } from "./table-look.js";
import { dispatchRowMove } from "../state/use-drag-reorder.js";
import { useDataGridFreeFlowDragReorder } from "../state/use-free-flow-drag-reorder.js";
import { DataGridReorderProvider, DataGridRowDragHandle } from "./data-grid-row-drag-handle.js";
import { RowActionButtons } from "../actions/row-action-buttons.js";
import { mergeRowMenuClassNames } from "../actions/row-action-content.js";
import { RowActionsMenu } from "../actions/row-actions-menu.js";
import { ColumnHelpButton, columnHelpLabel, resolveColumnMeaning, useDataGridColumnMeaning } from "./column-help.js";
import { useRowContextMenu } from "../actions/use-row-context-menu.js";
import { useDefaultRowActions } from "../actions/use-default-row-actions.js";
import { useDataGridCellRange } from "./use-cell-range.js";
import { useDataGridCellClipboard } from "./use-cell-clipboard.js";
import { useDataGridHistoryShortcuts } from "../keyboard/use-history-shortcuts.js";
import { DataGridHighlight, DataGridHighlightProvider } from "./data-grid-highlight.js";
import { isOpenRowKey, openRowKeys } from "../keyboard/open-key.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { isChildPress } from "@kitora/primitives/dom";
import { UIDefaultsProvider } from "@kitora/ui/defaults";
import { TruncatedText } from "@kitora/ui/truncate";
import { ChevronDown, ChevronRight, GripVertical } from "lucide-react";
import { Checkbox } from "@kitora/ui/checkbox";
import { useVirtualizer } from "@tanstack/react-virtual";
//#region src/ui/data-grid-virtual.tsx
/**
* <DataGridVirtual> — virtualized table renderer.
*
*   • B: pass `columns + height` → renders only the visible rows. Pairs
*     well with cursor pagination (load 1000s of rows, render only ~30).
*   • D: pass `groupBy` → flat row + group-header items virtualized
*     together. Linear-style "All issues" grouping in one scroll list.
*
* Trade-offs vs `<DataGrid>`:
*   - fixed `rowHeight` (no auto-size) — predictable virt math
*   - no per-column header menu chevron, no group-by-state-driven body
*     (keeps virt body code small; chrome handled at toolbar)
*   - keeps every other thing the providers expose: search / filter /
*     sort / selection / row actions / context menu / inline edit
*
* The "Infinite scroll" docs page (/kits/datagrid/docs/infinite-scroll) compares windowing with infinite loading.
*/
/** The utility columns' widths (Tailwind w-7 and w-9), for the header-group rows' leading spacer. */
const GRIP_WIDTH_PX = 28;
const CHECKBOX_WIDTH_PX = 36;
/** A virtualized table that renders only the rows in view, for long lists and grouped lists in one scroll; fixed row height. */
function DataGridVirtual({ columns, height, rowHeight = 40, groupHeaderHeight = 32, groupBy, groupLabel, selectable = true, onRowClick, leftActions, rightActions, rightMenuActions, contextMenuActions, rowMenuClassNames: rowMenuClassNamesProp, editHint: editHintProp, columnMeaning: columnMeaningProp, messages: messagesProp, useAdapterDefaults = true, onEditRow, rowLabel, rowAccent, enableRowReorder, dragHandle = "icon", className, cellSelection = false, copyHeaders = false, clipboardCodec, onPaste, columnGroups }) {
	const { rows, getRowId, loading: isLoading, mutators, capabilities, history } = useDataGrid();
	const { isSelected, toggleSelected, setSelectedIds, selectedIds, hiddenColumns, columnOrder, density, groupByColumnId, isGroupCollapsed, toggleGroup, search, searchColumnIds, rowMenuClassNames: providerRowMenuClassNames, messages: providerMessages } = useDataGridUI();
	const rowMenuClassNames = React.useMemo(() => mergeRowMenuClassNames(providerRowMenuClassNames, rowMenuClassNamesProp), [providerRowMenuClassNames, rowMenuClassNamesProp]);
	const messages = React.useMemo(() => resolveDataGridMessages(providerMessages, messagesProp), [providerMessages, messagesProp]);
	const highlightActiveIds = React.useMemo(() => {
		if (!search) return /* @__PURE__ */ new Set();
		const eligible = columns.filter((c) => c.meta?.searchable).map((c) => c.id);
		if (searchColumnIds === null) return new Set(eligible);
		return new Set(eligible.filter((id) => searchColumnIds.includes(id)));
	}, [
		columns,
		search,
		searchColumnIds
	]);
	const visible = React.useMemo(() => {
		return (columnOrder.length ? columns.toSorted((a, b) => {
			const ai = columnOrder.indexOf(a.id);
			const bi = columnOrder.indexOf(b.id);
			if (ai === -1 && bi === -1) return 0;
			if (ai === -1) return 1;
			if (bi === -1) return -1;
			return ai - bi;
		}) : columns).filter((c) => !hiddenColumns.includes(c.id));
	}, [
		columns,
		columnOrder,
		hiddenColumns
	]);
	const defaultActions = useDefaultRowActions({
		onEdit: onEditRow,
		rowLabel
	});
	const effectiveRightMenu = rightMenuActions ? rightMenuActions : useAdapterDefaults ? (r) => defaultActions(r) : void 0;
	const effectiveContextMenu = contextMenuActions ? contextMenuActions : useAdapterDefaults ? (r) => defaultActions(r) : void 0;
	const groupCol = React.useMemo(() => groupByColumnId ? columns.find((c) => c.id === groupByColumnId) ?? null : null, [columns, groupByColumnId]);
	const groupKeyOf = React.useMemo(() => {
		if (groupBy) return groupBy;
		if (groupCol) return groupCol.meta?.groupValue ? (r) => groupCol.meta.groupValue(r) : (r) => {
			const v = r[groupCol.id];
			return v == null ? "—" : String(v);
		};
		return null;
	}, [groupBy, groupCol]);
	const flat = React.useMemo(() => {
		if (!groupKeyOf) return rows.map((r) => ({
			kind: "row",
			row: r
		}));
		const buckets = /* @__PURE__ */ new Map();
		const order = [];
		for (const r of rows) {
			const k = groupKeyOf(r);
			if (!buckets.has(k)) {
				buckets.set(k, []);
				order.push(k);
			}
			buckets.get(k).push(r);
		}
		const out = [];
		for (const key of order) {
			const items = buckets.get(key);
			const label = groupLabel ? groupLabel(key, items) : groupCol?.meta?.groupLabel ? groupCol.meta.groupLabel(key, items) : key;
			out.push({
				kind: "header",
				key,
				label,
				count: items.length
			});
			if (!isGroupCollapsed(key)) for (const row of items) out.push({
				kind: "row",
				row
			});
		}
		return out;
	}, [
		rows,
		groupKeyOf,
		groupLabel,
		groupCol,
		isGroupCollapsed
	]);
	const reorderAvailable = !!enableRowReorder && (capabilities.bulkMoveRows || capabilities.moveRow);
	const reorderRowIds = React.useMemo(() => rows.map((r) => getRowId(r)), [rows, getRowId]);
	const { dropMark, itemProps: reorderItemProps, handleProps: reorderHandleProps, isDragSource: isReorderSource, mode: activeReorderMode } = useDataGridFreeFlowDragReorder({
		enabled: reorderAvailable,
		rowIds: reorderRowIds,
		selectedIds,
		orientation: "vertical",
		mode: dragHandle === "whole-row" ? "whole-row" : "handle",
		onMove: (ids, beforeId) => dispatchRowMove(mutators, ids, beforeId)
	});
	const reorderCtx = React.useMemo(() => ({
		handleProps: reorderHandleProps,
		isDragSource: isReorderSource,
		mode: reorderAvailable ? activeReorderMode : "off"
	}), [
		reorderHandleProps,
		isReorderSource,
		reorderAvailable,
		activeReorderMode
	]);
	const parentRef = React.useRef(null);
	const virtualizer = useVirtualizer({
		count: flat.length,
		getScrollElement: () => parentRef.current,
		estimateSize: (i) => {
			return flat[i]?.kind === "header" ? groupHeaderHeight : rowHeight;
		},
		overscan: 8
	});
	const navRows = React.useMemo(() => flat.flatMap((it) => it.kind === "row" ? [{
		id: getRowId(it.row),
		row: it.row
	}] : []), [flat, getRowId]);
	const navRowIds = React.useMemo(() => navRows.map((r) => r.id), [navRows]);
	const navRowById = React.useMemo(() => new Map(navRows.map((r) => [r.id, r.row])), [navRows]);
	const navColumnIds = React.useMemo(() => visible.map((c) => c.id), [visible]);
	const flatIndexOfRow = React.useMemo(() => {
		const map = /* @__PURE__ */ new Map();
		flat.forEach((it, i) => {
			if (it.kind === "row") map.set(getRowId(it.row), i);
		});
		return map;
	}, [flat, getRowId]);
	const gridRef = React.useRef(null);
	const gridId = React.useId();
	const cells = useDataGridCellRange({
		enabled: cellSelection,
		rowIds: navRowIds,
		columnIds: navColumnIds,
		isEditable: (rowId, columnId) => {
			const row = navRowById.get(rowId);
			const col = visible.find((c) => c.id === columnId);
			if (row === void 0 || !col?.meta?.edit || !mutators.updateRow) return false;
			if (col.meta.canRead && !col.meta.canRead(row)) return false;
			return col.meta.canEdit ? col.meta.canEdit(row) : true;
		},
		scrollerRef: parentRef,
		tableRef: gridRef,
		revealRow: (index) => {
			const id = navRowIds[index];
			const at = id === void 0 ? void 0 : flatIndexOfRow.get(id);
			if (at !== void 0) virtualizer.scrollToIndex(at, { align: "auto" });
		}
	});
	const clipboard = useDataGridCellClipboard({
		enabled: cellSelection,
		rows: navRows,
		columns: visible,
		range: cells.range,
		focus: cells.tabCell,
		tableRef: gridRef,
		copyHeaders,
		...clipboardCodec ? { codec: clipboardCodec } : {},
		...onPaste ? { onPaste } : {},
		onPasted: cells.selectRange,
		writePaste: pasteWriter(mutators.updateRow, history, visible)
	});
	const [gridEl, setGridEl] = React.useState(null);
	const attachGrid = React.useCallback((el) => {
		gridRef.current = el;
		setGridEl(el);
	}, []);
	useDataGridHistoryShortcuts({ host: gridEl });
	const editHintSetting = useDataGridEditHintSetting(editHintProp);
	const editHint = useDataGridEditHint({
		root: gridEl,
		enabled: cellSelection && editHintSetting.enabled,
		tooltip: editHintSetting.tooltip,
		text: messages.editHint
	});
	const meaningOf = useDataGridColumnMeaning(columnMeaningProp);
	const cellVersion = cellSelection ? JSON.stringify([
		cells.range,
		cells.tabCell,
		cells.editingCell,
		selectedIds.length,
		clipboard.menuActions.length
	]) : "";
	const groupRows = React.useMemo(() => columnGroups?.length ? columnGroupRows(columnGroups, visible.map((c) => ({
		id: c.id,
		pin: c.meta?.pin
	}))) : [], [columnGroups, visible]);
	const showGrip = reorderAvailable && dragHandle === "icon";
	const leadCount = (showGrip ? 1 : 0) + (selectable ? 1 : 0);
	const headerRowCount = 1 + groupRows.length;
	const widthOf = (id) => visible.find((c) => c.id === id)?.size ?? 160;
	const visibleIds = React.useMemo(() => flat.filter((it) => it.kind === "row").map((it) => getRowId(it.row)), [flat, getRowId]);
	const allSelected = visibleIds.length > 0 && visibleIds.every(isSelected);
	const someSelected = !allSelected && visibleIds.some(isSelected);
	const toggleAll = (next) => {
		if (next) setSelectedIds((prev) => Array.from(/* @__PURE__ */ new Set([...prev, ...visibleIds])));
		else setSelectedIds((prev) => prev.filter((id) => !visibleIds.includes(id)));
	};
	const cellText = density === "compact" ? "text-[12.5px]" : "text-[13px]";
	if (isLoading) return /* @__PURE__ */ jsx("div", {
		className: cn("overflow-hidden rounded-lg border border-border bg-card", className),
		style: { height },
		children: /* @__PURE__ */ jsx("div", { className: "h-full animate-pulse bg-muted/30" })
	});
	if (flat.length === 0) return /* @__PURE__ */ jsx("div", {
		className: cn("flex items-center justify-center rounded-lg border border-border bg-card text-sm text-muted-foreground", className),
		style: { height },
		children: "No rows"
	});
	return /* @__PURE__ */ jsx(DataGridHighlightProvider, {
		query: search,
		activeColumnIds: highlightActiveIds,
		children: /* @__PURE__ */ jsx(DataGridReorderProvider, {
			value: reorderCtx,
			children: /* @__PURE__ */ jsxs("div", {
				ref: attachGrid,
				className: cn("overflow-hidden rounded-lg border border-border bg-card", className),
				...cells.tableProps,
				...cellSelection ? {
					"aria-rowcount": headerRowCount + flat.length,
					"aria-colcount": leadCount + visible.length + (leftActions ? 1 : 0) + 1
				} : {},
				children: [
					groupRows.map((level, li) => {
						const parts = [];
						for (let i = 0; i < visible.length;) {
							const col = visible[i];
							const cell = level.find((c) => c.columnIds[0] === col.id);
							if (cell?.group) {
								const group = cell.group;
								const groupDescribed = hasDescription(group.description);
								const groupDescriptionId = columnDescriptionId(gridId, `group-${group.id}`);
								const groupHeader = typeof group.header === "function" ? group.header() : group.header;
								const groupTitle = typeof group.header === "string" ? group.header : group.id;
								const groupMeaning = resolveColumnMeaning({
									description: group.description,
									help: group.help,
									title: groupTitle,
									meaning: meaningOf(group.meaning)
								});
								parts.push(/* @__PURE__ */ jsx("div", {
									...cellSelection ? {
										role: "columnheader",
										"aria-colindex": leadCount + i + 1,
										"aria-colspan": cell.colSpan
									} : {},
									"aria-describedby": groupDescribed ? groupDescriptionId : void 0,
									"data-column-group": group.id,
									className: cn("h-[var(--dk-table-head-h,auto)] min-w-0 shrink-0 border-e border-b border-[color:var(--dk-table-divider,var(--color-border))] px-3 py-1.5 text-start font-mono text-[10px] uppercase tracking-wider text-muted-foreground [font-weight:var(--dk-table-head-weight,500)]", group.className),
									style: { width: cell.columnIds.reduce((w, id) => w + widthOf(id), 0) },
									children: /* @__PURE__ */ jsxs("span", {
										className: "flex min-w-0 items-center gap-1",
										children: [groupMeaning.tip !== null ? /* @__PURE__ */ jsx(ColumnDescriptionTip, {
											description: groupMeaning.tip,
											descriptionId: groupDescriptionId,
											cut: true,
											render: /* @__PURE__ */ jsx("span", {
												tabIndex: 0,
												"data-slot": "column-group-label",
												className: cn("block w-fit max-w-full min-w-0 truncate", COLUMN_DESCRIPTION_LABEL_CLASS)
											}),
											children: groupHeader
										}) : /* @__PURE__ */ jsx(TruncatedText, {
											"data-slot": "column-group-label",
											className: "block min-w-0",
											children: groupHeader
										}), groupMeaning.help ? /* @__PURE__ */ jsx(ColumnHelpButton, {
											help: groupMeaning.help,
											name: columnHelpLabel(messages.columnHelp, groupTitle)
										}) : null]
									})
								}, cell.key));
								i += cell.colSpan;
							} else {
								const span = cell ? cell.colSpan : 1;
								const ids = cell ? cell.columnIds : [col.id];
								parts.push(/* @__PURE__ */ jsx("div", {
									"aria-hidden": true,
									className: "shrink-0",
									style: { width: ids.reduce((w, id) => w + widthOf(id), 0) }
								}, `gap-${col.id}`));
								i += span;
							}
						}
						return /* @__PURE__ */ jsxs("div", {
							...cellSelection ? {
								role: "row",
								"aria-rowindex": li + 1
							} : {},
							className: "flex items-stretch bg-surface-1",
							children: [leadCount > 0 ? /* @__PURE__ */ jsx("div", {
								"aria-hidden": true,
								className: "shrink-0",
								style: { width: (showGrip ? GRIP_WIDTH_PX : 0) + (selectable ? CHECKBOX_WIDTH_PX : 0) }
							}) : null, parts]
						}, `group-row-${li}`);
					}),
					/* @__PURE__ */ jsxs("div", {
						className: cn("sticky top-0 z-10 flex items-center gap-0 border-b bg-surface-1", HEAD_RULE),
						...cellSelection ? {
							role: "row",
							"aria-rowindex": headerRowCount
						} : {},
						children: [
							reorderAvailable && dragHandle === "icon" ? /* @__PURE__ */ jsx("div", {
								className: "flex w-7 shrink-0 items-center justify-center py-2",
								"aria-hidden": true
							}) : null,
							selectable ? /* @__PURE__ */ jsx("div", {
								className: "flex w-9 shrink-0 items-center justify-center px-3 py-2",
								...cellSelection ? {
									role: "columnheader",
									"aria-colindex": showGrip ? 2 : 1
								} : {},
								children: /* @__PURE__ */ jsx(Checkbox, {
									checked: allSelected,
									indeterminate: someSelected,
									onCheckedChange: (v) => toggleAll(v),
									"aria-label": "Select all"
								})
							}) : null,
							visible.map((col, ci) => {
								const description = col.meta?.description;
								const described = hasDescription(description);
								const descriptionId = columnDescriptionId(gridId, col.id);
								const headerContent = typeof col.header === "function" ? col.header() : col.header;
								const headerLabel = col.meta?.label ?? (typeof col.header === "string" ? col.header : col.id);
								const meaning = resolveColumnMeaning({
									description,
									help: col.meta?.help,
									title: headerLabel,
									meaning: meaningOf(col.meta?.meaning)
								});
								return /* @__PURE__ */ jsx("div", {
									...cellSelection ? {
										role: "columnheader",
										"aria-colindex": leadCount + ci + 1
									} : {},
									"aria-describedby": described ? descriptionId : void 0,
									className: cn("shrink-0 overflow-hidden whitespace-nowrap px-3 py-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground", HEAD_WEIGHT, col.meta?.align && COLUMN_ALIGN_CLASS[col.meta.align], col.meta?.className),
									style: { width: col.size ?? 160 },
									children: /* @__PURE__ */ jsxs("span", {
										className: "inline-flex max-w-full min-w-0 items-center gap-1 align-top",
										children: [meaning.tip !== null ? /* @__PURE__ */ jsx(ColumnDescriptionTip, {
											description: meaning.tip,
											descriptionId,
											cut: true,
											render: /* @__PURE__ */ jsx("span", {
												tabIndex: 0,
												"data-slot": "column-header-label",
												className: cn("inline-block max-w-full min-w-0 truncate align-top", COLUMN_DESCRIPTION_LABEL_CLASS)
											}),
											children: headerContent
										}) : /* @__PURE__ */ jsx(TruncatedText, {
											"data-slot": "column-header-label",
											className: "block min-w-0",
											children: headerContent
										}), meaning.help ? /* @__PURE__ */ jsx(ColumnHelpButton, {
											help: meaning.help,
											name: columnHelpLabel(messages.columnHelp, headerLabel)
										}) : null]
									})
								}, col.id);
							})
						]
					}),
					/* @__PURE__ */ jsx(ColumnDescriptions, { items: headerDescriptions(gridId, visible, groupRows.flat()) }),
					editHint.node,
					/* @__PURE__ */ jsx(UIDefaultsProvider, {
						truncatedText: BODY_TRUNCATED_TEXT,
						children: /* @__PURE__ */ jsx(EditHintIdProvider, {
							value: editHint.id,
							children: /* @__PURE__ */ jsx(EditHintTipProvider, {
								value: editHint.tip,
								children: /* @__PURE__ */ jsx("div", {
									ref: parentRef,
									className: "overflow-auto",
									style: { height },
									children: /* @__PURE__ */ jsx("div", {
										style: {
											height: virtualizer.getTotalSize(),
											width: "100%",
											position: "relative"
										},
										...cells.bodyProps,
										children: virtualizer.getVirtualItems().map((vi) => {
											const item = flat[vi.index];
											if (!item) return null;
											const common = {
												position: "absolute",
												top: 0,
												left: 0,
												width: "100%",
												transform: `translateY(${vi.start}px)`,
												height: vi.size
											};
											if (item.kind === "header") {
												const collapsed = isGroupCollapsed(item.key);
												const toggle = /* @__PURE__ */ jsxs("div", {
													role: "button",
													tabIndex: 0,
													"aria-expanded": !collapsed,
													style: common,
													className: "flex items-center gap-2 border-b border-border bg-surface-1 px-3 outline-none hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
													onClick: () => toggleGroup(item.key),
													onKeyDown: (e) => {
														if (e.key !== "Enter" && e.key !== " ") return;
														e.preventDefault();
														toggleGroup(item.key);
													},
													children: [
														/* @__PURE__ */ jsx("span", {
															className: "inline-flex size-4 items-center justify-center text-muted-foreground",
															children: collapsed ? /* @__PURE__ */ jsx(ChevronRight, { className: "size-3.5 rtl:rotate-180" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "size-3.5" })
														}),
														/* @__PURE__ */ jsx("span", {
															className: "font-mono text-[10px] uppercase tracking-wider text-muted-foreground",
															children: groupCol?.meta?.label ?? (typeof groupCol?.header === "string" ? groupCol.header : groupCol?.id) ?? "Group"
														}),
														/* @__PURE__ */ jsx("span", {
															className: "font-medium text-foreground",
															children: item.label
														}),
														/* @__PURE__ */ jsx("span", {
															className: "font-mono text-[10px] tabular-nums text-muted-foreground",
															children: item.count
														})
													]
												}, `h-${item.key}`);
												return cellSelection ? /* @__PURE__ */ jsx("div", {
													role: "row",
													"aria-rowindex": headerRowCount + vi.index + 1,
													style: common,
													children: /* @__PURE__ */ jsx("div", {
														role: "gridcell",
														"aria-colindex": 1,
														"aria-colspan": leadCount + visible.length,
														className: "h-full",
														children: React.cloneElement(toggle, {
															key: void 0,
															style: { height: "100%" }
														})
													})
												}, `h-${item.key}`) : toggle;
											}
											const rid = getRowId(item.row);
											const mark = dropMark && dropMark.rowId === rid ? dropMark.side : null;
											return /* @__PURE__ */ jsx(VirtualRow, {
												row: item.row,
												rowIndex: vi.index,
												rowId: rid,
												style: common,
												cellText,
												columns: visible,
												selectable,
												selected: isSelected(rid),
												onSelectChange: (v) => toggleSelected(rid, v),
												onRowClick,
												left: leftActions?.(item.row),
												right: rightActions?.(item.row),
												rightMenu: effectiveRightMenu?.(item.row) ?? [],
												contextActions: effectiveContextMenu?.(item.row) ?? [],
												rowMenuClassNames,
												canUpdate: !!mutators.updateRow,
												editHintId: editHint.id,
												accent: rowAccent?.(item.row),
												dragProps: reorderAvailable ? reorderItemProps(rid) : void 0,
												wholeRowDrag: reorderAvailable && dragHandle === "whole-row",
												dropMark: mark,
												isDragSource: reorderAvailable ? isReorderSource(rid) : false,
												showHandle: reorderAvailable && dragHandle === "icon",
												cells: cellSelection ? cells : void 0,
												cellVersion,
												ariaRowIndex: cellSelection ? headerRowCount + vi.index + 1 : void 0,
												striped: vi.index % 2 === 1,
												leadCount,
												cellMenuActions: cellSelection ? clipboard.menuActions : void 0
											}, `r-${rid}`);
										})
									})
								})
							})
						})
					})
				]
			})
		})
	});
}
function VirtualRowImpl({ row, rowIndex, rowId, style, cellText, columns, selectable, selected, onSelectChange, onRowClick, left, right, rightMenu, contextActions, rowMenuClassNames, canUpdate = false, editHintId = null, accent, dragProps, wholeRowDrag, dropMark, isDragSource, showHandle, cells, ariaRowIndex, striped = false, leadCount, cellMenuActions }) {
	const ctx = useRowContextMenu({
		row,
		rowId,
		actions: contextActions,
		showCopyHelpers: true,
		...cellMenuActions ? { leadActions: cellMenuActions } : {},
		classNames: rowMenuClassNames
	});
	const utilityRole = cells ? "gridcell" : "presentation";
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("div", {
		...ctx.triggerProps,
		...dragProps,
		"data-row-id": rowId,
		style,
		role: "group",
		...cells ? {
			role: "row",
			"aria-rowindex": ariaRowIndex
		} : {},
		tabIndex: onRowClick && !cells ? 0 : void 0,
		"aria-keyshortcuts": onRowClick && !cells ? openRowKeys(dragProps) : void 0,
		onClick: (e) => {
			if (isChildPress(e)) return;
			if (cells?.consumeRowClick(e)) return;
			onRowClick?.(row);
		},
		onKeyDown: (e) => {
			if (!onRowClick || e.target !== e.currentTarget || isChildPress(e) || !isOpenRowKey(e, dragProps)) return;
			e.preventDefault();
			onRowClick(row);
		},
		className: cn("flex items-center border-b transition-colors", ROW_RULE, "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring", selected && "bg-[color:var(--dk-table-kit-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent))]", !selected && "hover:bg-[color:var(--dk-table-kit-hover,color-mix(in_oklab,var(--color-muted)_40%,transparent))]", !selected && striped && "[background-image:linear-gradient(var(--dk-table-kit-stripe,transparent),var(--dk-table-kit-stripe,transparent))]", onRowClick && "cursor-pointer", accent === "success" && "border-s-2 border-s-emerald-500", accent === "warn" && "border-s-2 border-s-amber-500", accent === "danger" && "border-s-2 border-s-rose-500", dropMark === "before" && "shadow-[inset_0_3px_0_0_var(--color-primary)]", dropMark === "after" && "shadow-[inset_0_-3px_0_0_var(--color-primary)]", isDragSource && "opacity-40", wholeRowDrag && "cursor-grab active:cursor-grabbing"),
		children: [
			showHandle ? /* @__PURE__ */ jsx("div", {
				role: utilityRole,
				"data-press-own": "",
				className: "flex w-7 shrink-0 items-center justify-center text-muted-foreground",
				children: /* @__PURE__ */ jsx(DataGridRowDragHandle, {
					rowId,
					"aria-label": "Drag to reorder",
					className: "opacity-60 transition-opacity hover:opacity-100",
					children: /* @__PURE__ */ jsx(GripVertical, { className: "size-3.5" })
				})
			}) : null,
			selectable ? /* @__PURE__ */ jsx("div", {
				role: utilityRole,
				"data-press-own": "",
				className: "flex w-9 shrink-0 items-center justify-center px-3",
				children: /* @__PURE__ */ jsx(Checkbox, {
					checked: selected,
					onCheckedChange: (v) => onSelectChange(v),
					"aria-label": "Select row"
				})
			}) : null,
			columns.map((col, ci) => {
				const edges = cells?.outlineOf(rowId, col.id) ?? null;
				const editingHere = !!cells?.editingCell && cells.editingCell.rowId === rowId && cells.editingCell.columnId === col.id;
				return /* @__PURE__ */ jsxs("div", {
					...cells?.cellProps(rowId, col.id),
					...cells ? { "aria-colindex": leadCount + ci + 1 } : {},
					"aria-describedby": cells && editHintId && canEditCell(row, col, canUpdate) ? editHintId : void 0,
					className: cn("shrink-0 overflow-hidden whitespace-nowrap px-3", cells && "relative flex h-full items-center", cells && "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", edges && "bg-[image:linear-gradient(var(--dk-table-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent)),var(--dk-table-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent)))] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]", cellText, col.meta?.align && COLUMN_ALIGN_CLASS[col.meta.align], col.meta?.className),
					style: { width: col.size ?? 160 },
					children: [edges ? /* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: cn("pointer-events-none absolute inset-0 border-primary forced-colors:border-[CanvasText]", edges.top && "border-t", edges.bottom && "border-b", edges.start && "border-s", edges.end && "border-e")
					}) : null, cells && col.meta?.edit ? /* @__PURE__ */ jsx(EditableCell, {
						row,
						rowIndex,
						rowId,
						col,
						editing: editingHere,
						onEditingChange: (next) => cells.setEditing({
							rowId,
							columnId: col.id
						}, next),
						tabIndex: -1
					}) : /* @__PURE__ */ jsx(TruncatedText, {
						className: "block",
						children: col.meta?.searchable ? /* @__PURE__ */ jsx(DataGridHighlight, {
							columnId: col.id,
							children: col.cell(row, rowIndex)
						}) : col.cell(row, rowIndex)
					})]
				}, col.id);
			}),
			left && left.length > 0 ? /* @__PURE__ */ jsx("div", {
				role: utilityRole,
				"data-press-own": "",
				className: "ms-2 shrink-0",
				children: /* @__PURE__ */ jsx(RowActionButtons, { actions: left })
			}) : null,
			/* @__PURE__ */ jsxs("div", {
				role: cells ? "gridcell" : void 0,
				className: "ms-auto flex shrink-0 items-center gap-0.5 px-2",
				children: [right && right.length > 0 ? /* @__PURE__ */ jsx(RowActionButtons, { actions: right }) : null, rightMenu.length > 0 ? /* @__PURE__ */ jsx(RowActionsMenu, {
					actions: rightMenu,
					align: "end",
					classNames: rowMenuClassNames
				}) : null]
			})
		]
	}), ctx.menu] });
}
const VirtualRow = /* @__PURE__ */ React.memo(VirtualRowImpl, (a, b) => a.row === b.row && a.rowId === b.rowId && a.selected === b.selected && a.style.transform === b.style.transform && a.accent === b.accent && a.dragProps?.ref === b.dragProps?.ref && !!a.wholeRowDrag === !!b.wholeRowDrag && a.dropMark === b.dropMark && a.isDragSource === b.isDragSource && !!a.showHandle === !!b.showHandle && a.cellVersion === b.cellVersion && a.ariaRowIndex === b.ariaRowIndex && a.rowMenuClassNames === b.rowMenuClassNames && a.editHintId === b.editHintId && a.canUpdate === b.canUpdate);
//#endregion
export { DataGridVirtual };
