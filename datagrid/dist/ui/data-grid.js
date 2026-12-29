"use client";
import { pasteWriter } from "../state/edit-history.js";
import { resolveDataGridMessages } from "../messages.js";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import { COLUMN_DESCRIPTION_LABEL_CLASS, ColumnDescriptionTip, ColumnDescriptions, columnDescriptionId, hasDescription, headerDescriptions } from "./column-description.js";
import { BODY_TRUNCATED_TEXT, EditHintIdProvider, EditHintTipProvider, useDataGridEditHint, useDataGridEditHintSetting } from "./edit-hint.js";
import { EditableCell, canEditCell } from "./editable-cell.js";
import { columnGroupRows, innermostGroupOf } from "./column-groups.js";
import { COLUMN_ALIGN_CLASS, PIN_EDGE_CELL, PIN_EDGE_HEAD, isLeadingPin, isTrailingPin, pinInset } from "./pin.js";
import { HEAD_HEIGHT, HEAD_RULE, HEAD_WEIGHT, ROW_RULE } from "./table-look.js";
import { useRowReorderDnd } from "../state/use-row-reorder-dnd.js";
import { dispatchRowMove, useDataGridRowDragReorder } from "../state/use-drag-reorder.js";
import { cycleHeaderSort, useDataGridPageSelection } from "../state/use-page-selection.js";
import { DataGridHint } from "./hint.js";
import { RowActionButtons } from "../actions/row-action-buttons.js";
import { mergeRowMenuClassNames } from "../actions/row-action-content.js";
import { RowActionsMenu } from "../actions/row-actions-menu.js";
import { ColumnHelpButton, ColumnMeaningBlock, columnHelpLabel, hasColumnHelp, hasColumnMeaningText, resolveColumnMeaning, useDataGridColumnMeaning } from "./column-help.js";
import { useRowContextMenu } from "../actions/use-row-context-menu.js";
import { useDefaultRowActions } from "../actions/use-default-row-actions.js";
import { computeAggregate, hasAggregates } from "../aggregate.js";
import { useDataGridCellRange } from "./use-cell-range.js";
import { useDataGridCellClipboard } from "./use-cell-clipboard.js";
import { useDataGridHistoryShortcuts } from "../keyboard/use-history-shortcuts.js";
import { DataGridHighlight, DataGridHighlightProvider } from "./data-grid-highlight.js";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { isChildPress } from "@kitora/primitives/dom";
import { UIDefaultsProvider } from "@kitora/ui/defaults";
import { TruncatedText } from "@kitora/ui/truncate";
import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, ChevronsUpDown, EyeOff, Filter, GripVertical, Pencil } from "lucide-react";
import { DragHandle, GripIcon } from "@kitora/dnd";
import { Checkbox } from "@kitora/ui/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
import { directionOf } from "@kitora/keyboard/roving";
//#region src/ui/data-grid.tsx
/**
* <DataGrid> — the table-layout renderer.
*
* Built from `useDataGrid()` (data) + `useDataGridUI()` (state). Wires
* every column-level feature:
*   • sort affordance + per-column header menu (Sort / Filter / Hide)
*   • drag-resize, drag-reorder (off for pinned cols; DnD kit, by
*     pointer or by Space + arrows on the header's grip)
*   • pinned columns (sticky positioning + boundary gradient)
*   • inline-edit (per-column `meta.edit`)
*   • aggregations footer (when any col has `meta.aggregate`)
*   • group-by sections (when `ui.groupByColumnId` is set)
*   • row drag-reorder (via `mutators.moveRow / bulkMoveRows`; DnD kit,
*     whole-row by pointer, Space + arrows on the grip by keyboard)
*   • row left/right slots (inline buttons + ellipsis menus)
*   • right-click context menu (auto-derived from adapter mutators
*     when caller doesn't supply `contextMenuActions`)
*   • cell range selection (opt-in `cellSelection`: the table becomes a
*     WAI-ARIA grid with one roving tab stop; see `use-cell-range.ts`)
*
* Most callers should use <DataGridView> instead — that picks the right
* layout (table / cards / kanban / custom) and forwards every prop here
* for the `'table'` case.
*
* The datagrid docs pages (/kits/datagrid/docs/*) cover each feature in turn.
*/
/** The row actions column sticks to the inline end in both reading directions (`pinInset('end', 0)`). */
const ROW_ACTIONS_INSET = pinInset("end", 0);
/** Its header cells: sticky over the scrolling headers, like a pinned column's header. */
const ROW_ACTIONS_HEAD = "sticky z-20 bg-surface-1";
/** The `aria-sort` value for a sortable header: its active direction, or `none` when unsorted. */
function ariaSortOf(direction) {
	if (direction === "asc") return "ascending";
	if (direction === "desc") return "descending";
	return "none";
}
/**
* Core grid — header / body / row selection / column hide-show / sort
* affordance. Filters, sort UI, pagination, and savedViews live in
* neighbouring plug-in components that read the same providers.
*/
function DataGrid({ columns, selectable = true, stickyHeader = true, empty, loading, onRowClick, rowClassName, className, enableColumnResize = true, enableColumnReorder = true, leftActions, rightActions, leftMenuActions, rightMenuActions, contextMenuActions, rowMenuClassNames: rowMenuClassNamesProp, editHint: editHintProp, columnMeaning: columnMeaningProp, messages: messagesProp, hideCopyHelpers, useAdapterDefaults = true, onEditRow, rowLabel, enableRowReorder, cellSelection = false, copyHeaders = false, clipboardCodec, onPaste, columnGroups }) {
	const defaultActions = useDefaultRowActions({
		onEdit: onEditRow,
		rowLabel
	});
	const effectiveRightMenu = rightMenuActions ? rightMenuActions : useAdapterDefaults ? (row) => defaultActions(row) : void 0;
	const effectiveContextMenu = contextMenuActions ? contextMenuActions : useAdapterDefaults ? (row) => defaultActions(row) : void 0;
	const { rows, loading: isLoading, fetching, getRowId, mutators, capabilities, childrenOf, loadChildrenFor, adapterRef: adapter, history } = useDataGrid();
	const { sort, setSort, selectedIds, setSelectedIds, isSelected, hiddenColumns, columnOrder, setColumnOrder, columnSizes, setColumnSize, density, toggleColumn, openFilterFor, groupByColumnId, isGroupCollapsed, toggleGroup, toggleRowExpansion, isRowExpanded, setBulkEditColumnId, search, searchColumnIds, rowMenuClassNames: providerRowMenuClassNames, messages: providerMessages } = useDataGridUI();
	const rowMenuClassNames = mergeRowMenuClassNames(providerRowMenuClassNames, rowMenuClassNamesProp);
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
	const groupCol = React.useMemo(() => columns.find((c) => c.id === groupByColumnId) ?? null, [columns, groupByColumnId]);
	const groups = React.useMemo(() => {
		if (!groupCol) return null;
		const valueFor = (row) => {
			if (groupCol.meta?.groupValue) return groupCol.meta.groupValue(row);
			const raw = row[groupCol.id];
			return raw == null ? "—" : String(raw);
		};
		const buckets = /* @__PURE__ */ new Map();
		const order = [];
		for (const row of rows) {
			const key = valueFor(row);
			if (!buckets.has(key)) {
				buckets.set(key, []);
				order.push(key);
			}
			buckets.get(key).push(row);
		}
		return {
			order,
			buckets
		};
	}, [rows, groupCol]);
	const rowReorderSupported = enableRowReorder !== false && capabilities.moveRow;
	const rowReorderActive = rowReorderSupported && sort.length === 0;
	const rowReorderDisabledReason = rowReorderSupported && sort.length > 0 ? "Clear sort to drag-reorder rows" : null;
	const rowReorderEnabled = rowReorderActive;
	const reorderRowIds = React.useMemo(() => groups ? groups.order.flatMap((key) => (groups.buckets.get(key) ?? []).map((r) => getRowId(r))) : rows.map((r) => getRowId(r)), [
		groups,
		rows,
		getRowId
	]);
	const reorderSelection = React.useMemo(() => capabilities.bulkMoveRows ? selectedIds ?? [] : [], [capabilities.bulkMoveRows, selectedIds]);
	const rowReorder = useDataGridRowDragReorder({
		enabled: rowReorderEnabled,
		rowIds: reorderRowIds,
		selectedIds: reorderSelection,
		orientation: "vertical",
		onMove: (ids, beforeId) => dispatchRowMove(mutators, ids, beforeId),
		mode: cellSelection ? "handle" : "whole-row"
	});
	const reorderableRows = React.useMemo(() => new Set(reorderRowIds), [reorderRowIds]);
	const resizingRef = React.useRef(null);
	const [resizingId, setResizingId] = React.useState(null);
	const startResize = React.useCallback((id, currentWidth) => (e) => {
		e.preventDefault();
		e.stopPropagation();
		resizingRef.current = {
			id,
			startX: e.clientX,
			startWidth: currentWidth,
			sign: directionOf(e.currentTarget) === "rtl" ? -1 : 1
		};
		setResizingId(id);
	}, []);
	React.useEffect(() => {
		if (!resizingId) return;
		const onMove = (e) => {
			const r = resizingRef.current;
			if (!r) return;
			const delta = (e.clientX - r.startX) * r.sign;
			const next = Math.max(40, r.startWidth + delta);
			setColumnSize(r.id, next);
		};
		const onUp = () => {
			resizingRef.current = null;
			setResizingId(null);
		};
		window.addEventListener("mousemove", onMove);
		window.addEventListener("mouseup", onUp);
		document.body.style.cursor = "col-resize";
		document.body.style.userSelect = "none";
		return () => {
			window.removeEventListener("mousemove", onMove);
			window.removeEventListener("mouseup", onUp);
			document.body.style.cursor = "";
			document.body.style.userSelect = "";
		};
	}, [resizingId, setColumnSize]);
	const hasRightSlot = !!rightActions || !!effectiveRightMenu;
	const rightSlotRef = React.useRef(null);
	const [rightSlotWidth, setRightSlotWidth] = React.useState(0);
	React.useLayoutEffect(() => {
		const el = rightSlotRef.current;
		if (!el) {
			setRightSlotWidth(0);
			return;
		}
		const measure = () => setRightSlotWidth(Math.round(el.getBoundingClientRect().width));
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		return () => observer.disconnect();
	}, [hasRightSlot]);
	const { visible, pinnedLeftOffsets, pinnedRightOffsets, lastPinnedLeftId, firstPinnedRightId } = React.useMemo(() => {
		const filtered = (columnOrder.length ? columns.toSorted((a, b) => {
			const ai = columnOrder.indexOf(a.id);
			const bi = columnOrder.indexOf(b.id);
			if (ai === -1 && bi === -1) return 0;
			if (ai === -1) return 1;
			if (bi === -1) return -1;
			return ai - bi;
		}) : columns).filter((c) => !hiddenColumns.includes(c.id));
		const left = filtered.filter((c) => isLeadingPin(c.meta?.pin));
		const right = filtered.filter((c) => isTrailingPin(c.meta?.pin));
		const middle = filtered.filter((c) => !isLeadingPin(c.meta?.pin) && !isTrailingPin(c.meta?.pin));
		const visible = [
			...left,
			...middle,
			...right
		];
		const widthOf = (c) => columnSizes[c.id] ?? c.size ?? 160;
		const pinnedLeftOffsets = /* @__PURE__ */ new Map();
		let acc = 0;
		for (const c of left) {
			pinnedLeftOffsets.set(c.id, acc);
			acc += widthOf(c);
		}
		const pinnedRightOffsets = /* @__PURE__ */ new Map();
		acc = hasRightSlot ? rightSlotWidth : 0;
		for (const c of right.toReversed()) {
			pinnedRightOffsets.set(c.id, acc);
			acc += widthOf(c);
		}
		return {
			visible,
			pinnedLeftOffsets,
			pinnedRightOffsets,
			lastPinnedLeftId: left[left.length - 1]?.id,
			firstPinnedRightId: right[0]?.id
		};
	}, [
		columns,
		columnOrder,
		hiddenColumns,
		columnSizes,
		hasRightSlot,
		rightSlotWidth
	]);
	const draggableColumnIds = React.useMemo(() => enableColumnReorder ? visible.filter((c) => c.meta?.draggable !== false && !c.meta?.pin).map((c) => c.id) : [], [visible, enableColumnReorder]);
	const groupRows = React.useMemo(() => columnGroups?.length ? columnGroupRows(columnGroups, visible.map((c) => ({
		id: c.id,
		pin: c.meta?.pin
	}))) : [], [columnGroups, visible]);
	const innerGroup = React.useMemo(() => columnGroups?.length ? innermostGroupOf(columnGroups) : null, [columnGroups]);
	const colReorder = useRowReorderDnd({
		...innerGroup ? { canDrop: (from, to) => innerGroup.get(from) === innerGroup.get(to) } : {},
		enabled: enableColumnReorder && draggableColumnIds.length > 1,
		rowIds: draggableColumnIds,
		selectedIds: [],
		orientation: "horizontal",
		preview: "clone",
		onMove: ([from], beforeId) => {
			if (from === void 0) return;
			const allIds = columns.map((c) => c.id);
			const next = (columnOrder.length ? [...columnOrder, ...allIds.filter((cid) => !columnOrder.includes(cid))] : allIds).filter((cid) => cid !== from);
			const insertAt = beforeId === null ? next.length : next.indexOf(beforeId);
			next.splice(insertAt < 0 ? next.length : insertAt, 0, from);
			setColumnOrder(next);
		}
	});
	const navRows = React.useMemo(() => {
		const out = [];
		if (!cellSelection) return out;
		const walk = (row) => {
			const id = getRowId(row);
			out.push({
				id,
				row
			});
			if (!capabilities.loadChildren || !isRowExpanded(id)) return;
			const kids = childrenOf(id);
			if (Array.isArray(kids)) kids.forEach(walk);
		};
		if (groups && groupCol) {
			for (const key of groups.order) if (!isGroupCollapsed(key)) (groups.buckets.get(key) ?? []).forEach(walk);
		} else rows.forEach(walk);
		return out;
	}, [
		cellSelection,
		rows,
		groups,
		groupCol,
		getRowId,
		capabilities.loadChildren,
		isRowExpanded,
		childrenOf,
		isGroupCollapsed
	]);
	const navRowIds = React.useMemo(() => navRows.map((r) => r.id), [navRows]);
	const navRowById = React.useMemo(() => new Map(navRows.map((r) => [r.id, r.row])), [navRows]);
	const navColumnIds = React.useMemo(() => visible.map((c) => c.id), [visible]);
	const tableRef = React.useRef(null);
	const scrollerRef = React.useRef(null);
	const isEmpty = !isLoading && rows.length === 0;
	const [emptyWidth, setEmptyWidth] = React.useState(0);
	React.useLayoutEffect(() => {
		const el = scrollerRef.current;
		if (!isEmpty || !el) return;
		const measure = () => setEmptyWidth(el.clientWidth);
		measure();
		if (typeof ResizeObserver === "undefined") return;
		const observer = new ResizeObserver(measure);
		observer.observe(el);
		return () => observer.disconnect();
	}, [isEmpty]);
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
		scrollerRef,
		tableRef
	});
	const clipboard = useDataGridCellClipboard({
		enabled: cellSelection,
		rows: navRows,
		columns: visible,
		range: cells.range,
		focus: cells.tabCell,
		tableRef,
		copyHeaders,
		...clipboardCodec ? { codec: clipboardCodec } : {},
		...onPaste ? { onPaste } : {},
		onPasted: cells.selectRange,
		writePaste: pasteWriter(mutators.updateRow, history, visible)
	});
	const [rootEl, setRootEl] = React.useState(null);
	useDataGridHistoryShortcuts({ host: rootEl });
	const editHintSetting = useDataGridEditHintSetting(editHintProp);
	const editHint = useDataGridEditHint({
		root: rootEl,
		...editHintSetting,
		text: messages.editHint
	});
	const meaningOf = useDataGridColumnMeaning(columnMeaningProp);
	const gridId = React.useId();
	const rowPad = density === "compact" ? "py-1.5" : "py-2.5";
	const cellText = density === "compact" ? "text-[12.5px]" : "text-[13px]";
	const hasLeftSlot = !!leftActions || !!leftMenuActions;
	const allVisibleIds = rows.map((r) => getRowId(r));
	const { allSelected, someSelected, toggleAll, toggleRow, onRowSelectClick: handleRowSelectClick } = useDataGridPageSelection(allVisibleIds);
	const onHeaderSort = (col) => {
		const fieldId = col.meta?.sortFieldId;
		if (!fieldId) return;
		setSort((prev) => cycleHeaderSort(prev, fieldId));
	};
	return /* @__PURE__ */ jsx(DataGridHighlightProvider, {
		query: search,
		activeColumnIds: highlightActiveIds,
		children: /* @__PURE__ */ jsx("div", {
			ref: setRootEl,
			className: cn("overflow-hidden rounded-lg border border-border bg-card", className),
			children: /* @__PURE__ */ jsxs("div", {
				ref: scrollerRef,
				className: "overflow-x-auto",
				children: [
					/* @__PURE__ */ jsxs("table", {
						ref: tableRef,
						className: "w-full border-collapse text-start",
						...cells.tableProps,
						"aria-rowcount": cellSelection ? 1 + groupRows.length + (isLoading ? 5 : rows.length === 0 ? 1 : navRowIds.length + (groups && groupCol ? groups.order.length : 0)) + (hasAggregates(visible) && rows.length > 0 ? 1 : 0) : void 0,
						"aria-colcount": cellSelection ? visible.length + (selectable ? 1 : 0) + (hasLeftSlot ? 1 : 0) + (hasRightSlot ? 1 : 0) + (rowReorderSupported ? 1 : 0) + (capabilities.loadChildren ? 1 : 0) : void 0,
						children: [
							/* @__PURE__ */ jsxs("thead", {
								className: cn(stickyHeader && "sticky top-0 z-10", "bg-surface-1 backdrop-blur-sm"),
								children: [groupRows.map((cellsOfRow, level) => /* @__PURE__ */ jsxs("tr", {
									className: "border-b border-[color:var(--dk-table-divider,var(--color-border))]",
									children: [
										level === 0 ? Array.from({ length: (rowReorderSupported ? 1 : 0) + (capabilities.loadChildren ? 1 : 0) + (hasLeftSlot ? 1 : 0) + (selectable ? 1 : 0) }).map((_, i) => /* @__PURE__ */ jsx("th", {
											rowSpan: groupRows.length,
											"aria-hidden": true
										}, `lead-${i}`)) : null,
										cellsOfRow.map((cell) => {
											const first = cell.columnIds[0];
											const last = cell.columnIds[cell.columnIds.length - 1];
											const pinSide = cell.pin === "none" ? void 0 : cell.pin;
											const stickyStyle = isLeadingPin(pinSide) && first ? pinInset(pinSide, pinnedLeftOffsets.get(first)) : isTrailingPin(pinSide) && last ? pinInset(pinSide, pinnedRightOffsets.get(last)) : {};
											const pinned = cell.pin !== "none";
											if (!cell.group) return /* @__PURE__ */ jsx("th", {
												colSpan: cell.colSpan,
												rowSpan: cell.rowSpan,
												"aria-hidden": true,
												className: cn(pinned && "sticky z-20 bg-surface-1"),
												style: stickyStyle
											}, cell.key);
											const group = cell.group;
											const groupDescribed = hasDescription(group.description);
											const groupDescriptionId = columnDescriptionId(gridId, `group-${group.id}`);
											const groupTitle = typeof group.header === "string" ? group.header : group.id;
											const groupMeaning = resolveColumnMeaning({
												description: group.description,
												help: group.help,
												title: groupTitle,
												meaning: meaningOf(group.meaning)
											});
											return /* @__PURE__ */ jsx("th", {
												colSpan: cell.colSpan,
												scope: "colgroup",
												...cellSelection ? {
													role: "columnheader",
													"aria-colspan": cell.colSpan
												} : {},
												"aria-describedby": groupDescribed ? groupDescriptionId : void 0,
												"data-column-group": group.id,
												className: cn("h-[var(--dk-table-head-h,auto)] max-w-0 border-e border-b border-[color:var(--dk-table-divider,var(--color-border))] px-3 py-1.5 text-start font-mono text-[10px] uppercase tracking-wider text-muted-foreground [font-weight:var(--dk-table-head-weight,500)]", pinned && "sticky z-20 bg-surface-1", group.className),
												style: stickyStyle,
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
														children: typeof group.header === "function" ? group.header() : group.header
													}) : /* @__PURE__ */ jsx(TruncatedText, {
														"data-slot": "column-group-label",
														className: "block min-w-0",
														children: typeof group.header === "function" ? group.header() : group.header
													}), groupMeaning.help ? /* @__PURE__ */ jsx(ColumnHelpButton, {
														help: groupMeaning.help,
														name: columnHelpLabel(messages.columnHelp, groupTitle)
													}) : null]
												})
											}, cell.key);
										}),
										level === 0 && hasRightSlot ? /* @__PURE__ */ jsx("th", {
											rowSpan: groupRows.length,
											"aria-hidden": true,
											className: ROW_ACTIONS_HEAD,
											style: ROW_ACTIONS_INSET
										}) : null
									]
								}, `group-${level}`)), /* @__PURE__ */ jsxs("tr", {
									className: cn("border-b", HEAD_RULE),
									children: [
										rowReorderSupported ? /* @__PURE__ */ jsx("th", {
											className: cn("w-7 border-b", HEAD_RULE),
											"aria-hidden": true
										}) : null,
										capabilities.loadChildren ? /* @__PURE__ */ jsx("th", {
											className: cn("w-7 border-b", HEAD_RULE),
											"aria-hidden": true
										}) : null,
										hasLeftSlot ? /* @__PURE__ */ jsx("th", {
											className: cn("w-px border-b", HEAD_RULE),
											"aria-hidden": true
										}) : null,
										selectable ? /* @__PURE__ */ jsx("th", {
											className: "w-9 px-3 py-2 text-start",
											children: /* @__PURE__ */ jsx(Checkbox, {
												checked: allSelected,
												indeterminate: someSelected,
												onCheckedChange: (v) => toggleAll(v),
												"aria-label": "Select all rows on this page"
											})
										}) : null,
										visible.map((col) => {
											const dir = sort.find((s) => s.fieldId === col.meta?.sortFieldId)?.direction;
											const sortable = !!col.meta?.sortFieldId;
											const width = columnSizes[col.id] ?? col.size;
											const resizable = enableColumnResize && col.meta?.resizable !== false;
											const isResizing = resizingId === col.id;
											const pin = col.meta?.pin;
											const draggableCol = draggableColumnIds.length > 1 && draggableColumnIds.includes(col.id);
											const colDrop = colReorder.dropMark?.rowId === col.id ? colReorder.dropMark.side : null;
											const headerLabel = col.meta?.label ?? (typeof col.header === "string" ? col.header : col.id);
											const description = col.meta?.description;
											const described = hasDescription(description);
											const descriptionId = columnDescriptionId(gridId, col.id);
											const headerContent = typeof col.header === "function" ? col.header() : col.header;
											const meaning = resolveColumnMeaning({
												description,
												help: col.meta?.help,
												title: headerLabel,
												meaning: meaningOf(col.meta?.meaning)
											});
											const stickyStyle = {
												...width ? { width } : {},
												...pinInset(pin, isLeadingPin(pin) ? pinnedLeftOffsets.get(col.id) : pinnedRightOffsets.get(col.id))
											};
											return /* @__PURE__ */ jsxs("th", {
												...draggableCol ? colReorder.itemProps(col.id) : {},
												"data-dnd-label": draggableCol ? headerLabel : void 0,
												"aria-sort": sortable ? ariaSortOf(dir) : void 0,
												"aria-describedby": described ? descriptionId : void 0,
												className: cn("group/colhead relative border-b px-3 py-2 font-mono text-[10px] whitespace-nowrap uppercase tracking-wider text-muted-foreground", HEAD_RULE, HEAD_HEIGHT, HEAD_WEIGHT, COLUMN_ALIGN_CLASS[col.meta?.align ?? "start"], draggableCol && "cursor-grab active:cursor-grabbing", colDrop === "before" && "border-s-2 border-s-primary", colDrop === "after" && "border-e-2 border-e-primary", pin && "sticky z-20 bg-surface-1", pin && (col.id === lastPinnedLeftId || col.id === firstPinnedRightId) && PIN_EDGE_HEAD[pin], col.meta?.className),
												style: stickyStyle,
												children: [
													draggableCol ? /* @__PURE__ */ jsx(DragHandle, {
														for: col.id,
														label: `Reorder column ${headerLabel}`,
														className: "absolute start-0 top-1/2 h-5 w-2.5 -translate-y-1/2 justify-start opacity-0 transition-opacity group-hover/colhead:opacity-60 hover:opacity-100 focus-visible:opacity-100",
														children: /* @__PURE__ */ jsx(GripIcon, { className: "h-3 w-[7.5px] shrink-0" })
													}) : null,
													/* @__PURE__ */ jsxs("span", {
														className: "inline-flex items-center gap-1",
														children: [
															sortable ? /* @__PURE__ */ jsxs(ColumnDescriptionTip, {
																description: meaning.tip,
																descriptionId,
																render: /* @__PURE__ */ jsx("button", {
																	type: "button",
																	"data-slot": "column-header-sort",
																	onClick: () => onHeaderSort(col),
																	className: "inline-flex items-center gap-1.5 [text-transform:inherit] transition-colors hover:text-foreground"
																}),
																children: [headerContent, /* @__PURE__ */ jsx(SortIcon, { dir })]
															}) : meaning.tip !== null ? /* @__PURE__ */ jsx(ColumnDescriptionTip, {
																description: meaning.tip,
																descriptionId,
																render: /* @__PURE__ */ jsx("span", {
																	tabIndex: 0,
																	"data-slot": "column-header-label",
																	className: COLUMN_DESCRIPTION_LABEL_CLASS
																}),
																children: headerContent
															}) : headerContent,
															meaning.help ? /* @__PURE__ */ jsx(ColumnHelpButton, {
																help: meaning.help,
																name: columnHelpLabel(messages.columnHelp, headerLabel)
															}) : null,
															/* @__PURE__ */ jsx(ColumnHeaderMenu, {
																col,
																currentDir: dir,
																onSortAsc: () => col.meta?.sortFieldId && setSort([{
																	fieldId: col.meta.sortFieldId,
																	direction: "asc"
																}]),
																onSortDesc: () => col.meta?.sortFieldId && setSort([{
																	fieldId: col.meta.sortFieldId,
																	direction: "desc"
																}]),
																onClearSort: () => col.meta?.sortFieldId && setSort((prev) => prev.filter((s) => s.fieldId !== col.meta.sortFieldId)),
																onBulkEdit: mutators.bulkUpdate && col.meta?.edit && (selectedIds?.length ?? 0) > 0 ? () => setBulkEditColumnId(col.id) : void 0,
																bulkEditCount: selectedIds?.length ?? 0,
																onFilter: () => col.meta?.filterFieldId && openFilterFor(col.meta.filterFieldId),
																onHide: () => toggleColumn(col.id)
															})
														]
													}),
													resizable ? /* @__PURE__ */ jsx("span", {
														onMouseDown: startResize(col.id, width ?? 160),
														className: cn("absolute end-0 top-0 z-10 h-full w-1.5 cursor-col-resize select-none", "after:absolute after:inset-y-0 after:end-0 after:w-px after:bg-transparent after:transition-colors", "hover:after:bg-primary", isResizing && "after:bg-primary"),
														"aria-hidden": true
													}) : null
												]
											}, col.id);
										}),
										hasRightSlot ? /* @__PURE__ */ jsx("th", {
											ref: rightSlotRef,
											"data-slot": "row-actions-head",
											className: cn("w-px border-b", HEAD_RULE, ROW_ACTIONS_HEAD, !firstPinnedRightId && PIN_EDGE_HEAD.end),
											style: ROW_ACTIONS_INSET,
											"aria-hidden": true
										}) : null
									]
								})]
							}),
							/* @__PURE__ */ jsx("tbody", {
								className: cn(fetching && !isLoading && "opacity-70 transition-opacity"),
								...cells.bodyProps,
								children: /* @__PURE__ */ jsx(UIDefaultsProvider, {
									truncatedText: BODY_TRUNCATED_TEXT,
									children: /* @__PURE__ */ jsx(EditHintIdProvider, {
										value: editHint.id,
										children: /* @__PURE__ */ jsx(EditHintTipProvider, {
											value: editHint.tip,
											children: isLoading ? loading ?? /* @__PURE__ */ jsx(SkeletonRows, {
												rows: 5,
												cols: visible.length + (selectable ? 1 : 0) + (hasLeftSlot ? 1 : 0) + (hasRightSlot ? 1 : 0) + (rowReorderSupported ? 1 : 0) + (capabilities.loadChildren ? 1 : 0)
											}) : rows.length === 0 ? /* @__PURE__ */ jsx("tr", { children: /* @__PURE__ */ jsx("td", {
												colSpan: visible.length + (selectable ? 1 : 0) + (hasLeftSlot ? 1 : 0) + (hasRightSlot ? 1 : 0) + (rowReorderSupported ? 1 : 0) + (capabilities.loadChildren ? 1 : 0),
												className: "p-0",
												children: /* @__PURE__ */ jsx("div", {
													"data-slot": "empty",
													className: "sticky start-0 px-6 py-10 text-center text-sm text-muted-foreground",
													style: emptyWidth > 0 ? { width: emptyWidth } : void 0,
													children: empty ?? "No rows"
												})
											}) }) : /* @__PURE__ */ jsx(Fragment, { children: (() => {
												const renderRow = (row, rowIndex, depth = 0) => {
													const id = getRowId(row);
													const treeSupported = capabilities.loadChildren;
													const expanded = treeSupported && isRowExpanded(id);
													const cached = treeSupported ? childrenOf(id) : null;
													const isLoading = expanded && cached === null;
													const treeIsLeaf = adapter.hasChildren?.(row) === false || cached !== null && cached.length === 0;
													const onToggleTree = treeSupported ? () => {
														if (!isRowExpanded(id) && cached === null) loadChildrenFor(id);
														toggleRowExpansion(id);
													} : void 0;
													const out = [/* @__PURE__ */ jsx(DataGridRow, {
														row,
														rowIndex,
														rowId: id,
														selected: isSelected(id),
														onSelectChange: (v) => toggleRow(id, v, rowIndex),
														onRowSelectClick: handleRowSelectClick,
														selectable,
														columns: visible,
														rowPad,
														cellText,
														onRowClick,
														rowClassName,
														leftActions,
														rightActions,
														leftMenuActions,
														rightMenuActions: effectiveRightMenu,
														contextMenuActions: effectiveContextMenu,
														rowMenuClassNames,
														canUpdate: !!mutators.updateRow,
														editHintId: editHint.id,
														hideCopyHelpers,
														reorderSupported: rowReorderSupported,
														reorderDisabledReason: rowReorderDisabledReason,
														reorderEnabled: rowReorderEnabled,
														dragging: rowReorder.isDragSource(id),
														dropSide: rowReorder.dropMark?.rowId === id ? rowReorder.dropMark.side : null,
														dragLabel: rowLabel?.(row),
														dragProps: reorderableRows.has(id) ? rowReorder.itemProps(id) : void 0,
														dragHandleProps: rowReorder.handleProps(id),
														cells: cellSelection ? cells : void 0,
														cellMenuActions: cellSelection ? clipboard.menuActions : void 0,
														pinnedLeftOffsets,
														pinnedRightOffsets,
														lastPinnedLeftId,
														firstPinnedRightId,
														treeSupported: !!treeSupported,
														treeDepth: depth,
														treeExpanded: expanded,
														treeLoading: isLoading,
														treeIsLeaf,
														onToggleTree
													}, id)];
													if (expanded && Array.isArray(cached)) cached.forEach((child, ci) => {
														out.push(...renderRow(child, ci, depth + 1));
													});
													return out;
												};
												const totalCols = visible.length + (selectable ? 1 : 0) + (hasLeftSlot ? 1 : 0) + (hasRightSlot ? 1 : 0) + (rowReorderSupported ? 1 : 0) + (capabilities.loadChildren ? 1 : 0);
												if (groups && groupCol) {
													let i = 0;
													return groups.order.map((key) => {
														const groupRows = groups.buckets.get(key) ?? [];
														const collapsed = isGroupCollapsed(key);
														const groupIds = groupRows.map((r) => getRowId(r));
														const allSel = groupIds.length > 0 && groupIds.every((gid) => isSelected(gid));
														const someSel = !allSel && groupIds.some((gid) => isSelected(gid));
														const label = groupCol.meta?.groupLabel ? groupCol.meta.groupLabel(key, groupRows) : key;
														return /* @__PURE__ */ jsxs(React.Fragment, { children: [/* @__PURE__ */ jsx("tr", {
															className: "cursor-pointer border-b border-border bg-surface-1 hover:bg-muted/40",
															onClick: () => toggleGroup(key),
															children: /* @__PURE__ */ jsx("td", {
																colSpan: totalCols,
																className: "px-3 py-1.5 text-[12px]",
																children: /* @__PURE__ */ jsxs("div", {
																	className: "flex items-center gap-2",
																	children: [
																		/* @__PURE__ */ jsx("span", {
																			className: "inline-flex size-4 items-center justify-center text-muted-foreground",
																			children: collapsed ? /* @__PURE__ */ jsx(ChevronRight, { className: "size-3.5 rtl:rotate-180" }) : /* @__PURE__ */ jsx(ChevronDown, { className: "size-3.5" })
																		}),
																		selectable ? /* @__PURE__ */ jsx("span", {
																			role: "presentation",
																			onClick: (e) => e.stopPropagation(),
																			children: /* @__PURE__ */ jsx(Checkbox, {
																				checked: allSel,
																				indeterminate: someSel,
																				onCheckedChange: (v) => {
																					if (v) setSelectedIds((prev) => Array.from(/* @__PURE__ */ new Set([...prev, ...groupIds])));
																					else setSelectedIds((prev) => prev.filter((pid) => !groupIds.includes(pid)));
																				},
																				"aria-label": `Select all in ${key}`
																			})
																		}) : null,
																		/* @__PURE__ */ jsx("span", {
																			className: "font-mono text-[10px] uppercase tracking-wider text-muted-foreground",
																			children: groupCol.meta?.label ?? (typeof groupCol.header === "string" ? groupCol.header : groupCol.id)
																		}),
																		/* @__PURE__ */ jsx("span", {
																			className: "font-medium text-foreground",
																			children: label
																		}),
																		/* @__PURE__ */ jsx("span", {
																			className: "font-mono text-[10px] tabular-nums text-muted-foreground",
																			children: groupRows.length
																		})
																	]
																})
															})
														}), collapsed ? null : groupRows.map((row) => renderRow(row, i++))] }, key);
													});
												}
												return rows.map((row, rowIndex) => renderRow(row, rowIndex));
											})() })
										})
									})
								})
							}),
							hasAggregates(visible) && rows.length > 0 ? /* @__PURE__ */ jsx("tfoot", {
								className: "border-t border-border bg-surface-1",
								children: /* @__PURE__ */ jsxs("tr", { children: [
									rowReorderSupported ? /* @__PURE__ */ jsx("td", {
										className: "w-7",
										"aria-hidden": true
									}) : null,
									capabilities.loadChildren ? /* @__PURE__ */ jsx("td", {
										className: "w-7",
										"aria-hidden": true
									}) : null,
									hasLeftSlot ? /* @__PURE__ */ jsx("td", {
										className: "w-px",
										"aria-hidden": true
									}) : null,
									selectable ? /* @__PURE__ */ jsx("td", {
										className: "w-9 px-3",
										"aria-hidden": true
									}) : null,
									visible.map((col) => {
										const pin = col.meta?.pin;
										const stickyStyle = pinInset(pin, isLeadingPin(pin) ? pinnedLeftOffsets.get(col.id) : pinnedRightOffsets.get(col.id));
										const value = computeAggregate(col, rows);
										return /* @__PURE__ */ jsx("td", {
											className: cn("px-3 py-2 font-mono text-[11px] tabular-nums", col.meta?.align && COLUMN_ALIGN_CLASS[col.meta.align], pin && "sticky z-10 bg-surface-1"),
											style: stickyStyle,
											children: value !== void 0 ? /* @__PURE__ */ jsx("span", {
												className: "text-foreground",
												children: value
											}) : null
										}, col.id);
									}),
									hasRightSlot ? /* @__PURE__ */ jsx("td", {
										className: "sticky z-10 w-px bg-surface-1",
										style: ROW_ACTIONS_INSET,
										"aria-hidden": true
									}) : null
								] })
							}) : null
						]
					}),
					/* @__PURE__ */ jsx(ColumnDescriptions, { items: headerDescriptions(gridId, visible, groupRows.flat()) }),
					editHint.node
				]
			})
		})
	});
}
function DataGridRow({ row, rowIndex, rowId, selected, onSelectChange, onRowSelectClick, selectable, columns, rowPad, cellText, onRowClick, rowClassName, leftActions, rightActions, leftMenuActions, rightMenuActions, contextMenuActions, rowMenuClassNames, canUpdate = false, editHintId = null, hideCopyHelpers, reorderSupported, reorderEnabled, reorderDisabledReason, dragging, dropSide, dragProps, dragLabel, dragHandleProps, cells, cellMenuActions, pinnedLeftOffsets, pinnedRightOffsets, lastPinnedLeftId, firstPinnedRightId, treeSupported, treeDepth = 0, treeExpanded, treeLoading, treeIsLeaf, onToggleTree }) {
	const ctxActions = contextMenuActions?.(row) ?? [];
	const ctx = useRowContextMenu({
		row,
		rowId,
		actions: ctxActions,
		showCopyHelpers: !hideCopyHelpers,
		...cellMenuActions ? { leadActions: cellMenuActions } : {},
		classNames: rowMenuClassNames
	});
	const left = leftActions?.(row) ?? [];
	const leftMenu = leftMenuActions?.(row) ?? [];
	const right = rightActions?.(row) ?? [];
	const rightMenu = rightMenuActions?.(row) ?? [];
	const hasLeftSlot = left.length > 0 || leftMenu.length > 0;
	const hasRightSlot = right.length > 0 || rightMenu.length > 0;
	return /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsxs("tr", {
		...ctx.triggerProps,
		"data-row-id": rowId,
		...reorderEnabled ? dragProps : void 0,
		"data-dnd-label": reorderEnabled ? dragLabel : void 0,
		onClick: (e) => {
			if (isChildPress(e)) return;
			if (cells?.consumeRowClick(e)) return;
			if (onRowSelectClick?.(rowId, rowIndex, e)) return;
			onRowClick?.(row);
		},
		className: cn("border-b transition-colors", ROW_RULE, selected && "bg-[color:var(--dk-table-kit-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent))]", !selected && "hover:bg-[color:var(--dk-table-kit-hover,color-mix(in_oklab,var(--color-muted)_40%,transparent))]", !selected && "even:[background-image:linear-gradient(var(--dk-table-kit-stripe,transparent),var(--dk-table-kit-stripe,transparent))]", onRowClick && "cursor-pointer", dragging && "opacity-40", dropSide === "before" && "border-t-2 border-t-primary", dropSide === "after" && "border-b-2 border-b-primary", rowClassName?.(row, rowIndex)),
		children: [
			reorderSupported ? /* @__PURE__ */ jsx("td", {
				className: "w-7 px-1 py-1 align-middle",
				onClick: (e) => e.stopPropagation(),
				children: reorderEnabled && dragProps ? /* @__PURE__ */ jsx(DataGridHint, {
					label: "Drag to reorder",
					children: /* @__PURE__ */ jsx(DragHandle, {
						for: rowId,
						label: "Drag to reorder",
						className: "size-5 h-5",
						...dragHandleProps,
						children: /* @__PURE__ */ jsx(GripVertical, { className: "size-3" })
					})
				}) : /* @__PURE__ */ jsx(DataGridHint, {
					label: reorderDisabledReason ?? "Drag disabled",
					children: /* @__PURE__ */ jsx("span", {
						role: "img",
						className: "flex size-5 cursor-not-allowed items-center justify-center rounded text-muted-foreground/40",
						"aria-label": reorderDisabledReason ?? "Drag disabled",
						children: /* @__PURE__ */ jsx(GripVertical, {
							className: "size-3",
							"aria-hidden": true
						})
					})
				})
			}) : null,
			treeSupported ? /* @__PURE__ */ jsx("td", {
				className: "w-7 px-1 py-1 align-middle",
				onClick: (e) => e.stopPropagation(),
				style: { paddingInlineStart: 4 + treeDepth * 16 },
				children: !treeIsLeaf ? /* @__PURE__ */ jsx("button", {
					type: "button",
					onClick: onToggleTree,
					className: "flex size-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground",
					"aria-label": treeExpanded ? "Collapse" : "Expand",
					children: treeLoading ? /* @__PURE__ */ jsx("span", { className: "block size-2 animate-pulse rounded-full bg-muted-foreground/60" }) : treeExpanded ? /* @__PURE__ */ jsx(ChevronDown, { className: "size-3" }) : /* @__PURE__ */ jsx(ChevronRight, { className: "size-3 rtl:rotate-180" })
				}) : null
			}) : null,
			hasLeftSlot ? /* @__PURE__ */ jsx("td", {
				className: "px-2 py-1 align-middle",
				onClick: (e) => e.stopPropagation(),
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex items-center gap-0.5",
					children: [leftMenu.length > 0 ? /* @__PURE__ */ jsx(RowActionsMenu, {
						actions: leftMenu,
						align: "start",
						ariaLabel: "Row actions",
						classNames: rowMenuClassNames
					}) : null, left.length > 0 ? /* @__PURE__ */ jsx(RowActionButtons, { actions: left }) : null]
				})
			}) : null,
			selectable ? /* @__PURE__ */ jsx("td", {
				className: "px-3 py-2",
				onClick: (e) => {
					e.stopPropagation();
					if (e.shiftKey && onRowSelectClick?.(rowId, rowIndex, e)) e.preventDefault();
				},
				children: /* @__PURE__ */ jsx(Checkbox, {
					checked: selected,
					onCheckedChange: (v) => onSelectChange(v),
					"aria-label": "Select row"
				})
			}) : null,
			columns.map((col) => {
				const pin = col.meta?.pin;
				const stickyStyle = pinInset(pin, isLeadingPin(pin) ? pinnedLeftOffsets?.get(col.id) : pinnedRightOffsets?.get(col.id));
				const edges = cells?.outlineOf(rowId, col.id) ?? null;
				const editingHere = !!cells?.editingCell && cells.editingCell.rowId === rowId && cells.editingCell.columnId === col.id;
				return /* @__PURE__ */ jsxs("td", {
					...cells?.cellProps(rowId, col.id),
					"aria-describedby": cells && editHintId && canEditCell(row, col, canUpdate) ? editHintId : void 0,
					className: cn("px-3 align-middle", cells && !pin && "relative", cells && "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring", edges && "bg-[image:linear-gradient(var(--dk-table-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent)),var(--dk-table-selected,color-mix(in_oklab,var(--color-primary)_8%,transparent)))] forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]", rowPad, cellText, col.meta?.align && COLUMN_ALIGN_CLASS[col.meta.align], pin && "sticky z-10", pin && !selected && "bg-card", pin && selected && "bg-[var(--dk-table-kit-selected-pinned,color-mix(in_oklab,var(--color-primary)_8%,var(--color-card)))]", pin && (col.id === lastPinnedLeftId || col.id === firstPinnedRightId) && PIN_EDGE_CELL[pin], col.meta?.className),
					style: stickyStyle,
					children: [edges ? /* @__PURE__ */ jsx("span", {
						"aria-hidden": true,
						className: cn("pointer-events-none absolute inset-0 border-primary forced-colors:border-[CanvasText]", edges.top && "border-t", edges.bottom && "border-b", edges.start && "border-s", edges.end && "border-e")
					}) : null, col.meta?.edit ? /* @__PURE__ */ jsx(EditableCell, {
						row,
						rowIndex,
						rowId,
						col,
						...cells ? {
							editing: editingHere,
							onEditingChange: (next) => cells.setEditing({
								rowId,
								columnId: col.id
							}, next),
							tabIndex: -1
						} : {}
					}) : col.meta?.searchable ? /* @__PURE__ */ jsx(DataGridHighlight, {
						columnId: col.id,
						children: col.cell(row, rowIndex)
					}) : col.cell(row, rowIndex)]
				}, col.id);
			}),
			hasRightSlot ? /* @__PURE__ */ jsx("td", {
				"data-slot": "row-actions",
				className: cn("sticky z-10 px-2 py-1 align-middle", !selected && "bg-card", selected && "bg-[var(--dk-table-kit-selected-pinned,color-mix(in_oklab,var(--color-primary)_8%,var(--color-card)))]", !firstPinnedRightId && PIN_EDGE_CELL.end),
				style: ROW_ACTIONS_INSET,
				onClick: (e) => e.stopPropagation(),
				children: /* @__PURE__ */ jsxs("div", {
					className: "flex items-center justify-end gap-0.5",
					children: [right.length > 0 ? /* @__PURE__ */ jsx(RowActionButtons, { actions: right }) : null, rightMenu.length > 0 ? /* @__PURE__ */ jsx(RowActionsMenu, {
						actions: rightMenu,
						align: "end",
						ariaLabel: "Row actions",
						classNames: rowMenuClassNames
					}) : null]
				})
			}) : null
		]
	}), ctx.menu] });
}
/** A column header's options menu (sort ascending or descending, clear, filter, edit selected, hide), as `<DataGrid>` draws it; public as `DataGridColumnHeaderMenu`. */
function ColumnHeaderMenu({ col, currentDir, onSortAsc, onSortDesc, onClearSort, onFilter, onHide, onBulkEdit, bulkEditCount }) {
	const sortable = !!col.meta?.sortFieldId;
	const filterable = !!col.meta?.filterFieldId;
	const hideable = col.meta?.hideable !== false;
	const bulkEditable = !!onBulkEdit && !!col.meta?.edit && (bulkEditCount ?? 0) > 0;
	const description = col.meta?.description;
	const described = hasDescription(description) || hasColumnHelp(col.meta?.help);
	const descriptionId = React.useId();
	if (!sortable && !filterable && !hideable && !bulkEditable) return null;
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsx("button", {
			type: "button",
			"aria-label": `Column options for ${typeof col.header === "string" ? col.header : col.id}`,
			className: cn("ms-1.5 inline-flex size-4 shrink-0 items-center justify-center rounded text-muted-foreground/60 opacity-0 transition-opacity hover:bg-muted hover:text-foreground group-hover/colhead:opacity-100 focus-visible:opacity-100 data-[popup-open]:opacity-100", described && "pointer-coarse:opacity-100"),
			onClick: (e) => e.stopPropagation(),
			children: /* @__PURE__ */ jsx(ChevronDown, { className: "size-3" })
		})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "start",
		className: "min-w-40 p-0.5",
		"aria-describedby": hasColumnMeaningText(description, col.meta?.help) ? descriptionId : void 0,
		children: [
			described ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(ColumnMeaningBlock, {
				id: descriptionId,
				description,
				help: col.meta?.help
			}), /* @__PURE__ */ jsx(DropdownMenuSeparator, { className: "my-0.5" })] }) : null,
			sortable ? /* @__PURE__ */ jsxs(Fragment, { children: [
				/* @__PURE__ */ jsxs(DropdownMenuItem, {
					onClick: onSortAsc,
					className: "h-7 gap-1.5 px-2 py-0 text-xs",
					children: [
						/* @__PURE__ */ jsx(ArrowUp, { className: "size-3" }),
						"Sort ascending",
						currentDir === "asc" ? /* @__PURE__ */ jsx("span", { className: "ms-auto size-1 rounded-full bg-primary" }) : null
					]
				}),
				/* @__PURE__ */ jsxs(DropdownMenuItem, {
					onClick: onSortDesc,
					className: "h-7 gap-1.5 px-2 py-0 text-xs",
					children: [
						/* @__PURE__ */ jsx(ArrowDown, { className: "size-3" }),
						"Sort descending",
						currentDir === "desc" ? /* @__PURE__ */ jsx("span", { className: "ms-auto size-1 rounded-full bg-primary" }) : null
					]
				}),
				currentDir ? /* @__PURE__ */ jsxs(DropdownMenuItem, {
					onClick: onClearSort,
					className: "h-7 gap-1.5 px-2 py-0 text-xs text-muted-foreground",
					children: [/* @__PURE__ */ jsx(ChevronsUpDown, { className: "size-3" }), "Clear sort"]
				}) : null
			] }) : null,
			sortable && (filterable || hideable) ? /* @__PURE__ */ jsx(DropdownMenuSeparator, { className: "my-0.5" }) : null,
			filterable ? /* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: onFilter,
				className: "h-7 gap-1.5 px-2 py-0 text-xs",
				children: [/* @__PURE__ */ jsx(Filter, { className: "size-3" }), "Filter…"]
			}) : null,
			bulkEditable ? /* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: onBulkEdit,
				className: "h-7 gap-1.5 px-2 py-0 text-xs",
				children: [
					/* @__PURE__ */ jsx(Pencil, { className: "size-3" }),
					"Edit selected (",
					bulkEditCount,
					")"
				]
			}) : null,
			hideable ? /* @__PURE__ */ jsxs(DropdownMenuItem, {
				onClick: onHide,
				className: "h-7 gap-1.5 px-2 py-0 text-xs",
				children: [/* @__PURE__ */ jsx(EyeOff, { className: "size-3" }), "Hide column"]
			}) : null
		]
	})] });
}
/** A sortable header's icon: up, down, or both while unsorted; public as `DataGridSortIcon`. */
function SortIcon({ dir }) {
	if (dir === "asc") return /* @__PURE__ */ jsx(ArrowUp, {
		className: "size-3 text-foreground",
		"aria-hidden": true
	});
	if (dir === "desc") return /* @__PURE__ */ jsx(ArrowDown, {
		className: "size-3 text-foreground",
		"aria-hidden": true
	});
	return /* @__PURE__ */ jsx(ChevronsUpDown, {
		className: "size-3 opacity-60",
		"aria-hidden": true
	});
}
function SkeletonRows({ rows, cols }) {
	return /* @__PURE__ */ jsx(Fragment, { children: Array.from({ length: rows }).map((_, i) => /* @__PURE__ */ jsx("tr", {
		className: "border-b border-border/60",
		children: Array.from({ length: cols }).map((__, j) => /* @__PURE__ */ jsx("td", {
			className: "px-3 py-3",
			children: /* @__PURE__ */ jsx("div", { className: "h-3 w-full animate-pulse rounded bg-muted" })
		}, j))
	}, i)) });
}
//#endregion
export { ColumnHeaderMenu, DataGrid, SortIcon, ariaSortOf };
