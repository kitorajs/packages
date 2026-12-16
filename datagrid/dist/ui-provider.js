"use client";
import { useControllable } from "./state/use-controllable.js";
import { resolveDataGridMessages } from "./messages.js";
import { rangeOf } from "@kitora/spreadsheet/core";
import * as React from "react";
import { jsx } from "react/jsx-runtime";
//#region src/ui-provider.tsx
/**
* <DataGridUIProvider> — single context that holds **all UI state**.
*
* Lifted up here (not into <DataGrid>) so:
*   • plug-in feature components in any DOM order share selection /
*     filters / sort / view state
*   • bulk-action bars / saved-views dropdowns can render OUTSIDE the
*     grid and still see selection
*   • URL state sync serializes the entire state from one place
*
* State pieces (in display order):
*   - search, filters, sort               → drive the query
*   - pagination (cursor + page) + pageSize
*   - selectedIds + helpers               → bulk bar, kanban cards, group-select
*   - hidden / order / sizes              → column visibility, drag-reorder, drag-resize
*   - density + densityMode               → 3-state toggle, auto = media query
*   - layoutId                            → <DataGridView> picks the layout
*   - viewId                              → active saved view
*   - filterPickerOpen + initialField     → lifted so column header menus
*                                            + `f` shortcut drive the same picker
*   - shortcutsHelpOpen                   → `?` opens it
*   - detailRowId                         → click-to-open detail drawer
*   - groupByColumnId + collapsedGroups   → group-by feature
*   - cellSelection (+ the visible axes)  → the cell range of a grid with
*                                            `cellSelection` on; the one
*                                            controlled state here
*
* The datagrid "Getting started" docs page (/kits/datagrid/docs/getting-started) explains the data / UI split.
*/
/** `cellSelection` resolved against `axes`: null when there is none or a corner is not visible any more. */
function resolveCellRange(selection, axes) {
	if (!selection || !axes) return null;
	const r0 = axes.rowIds.indexOf(selection.anchor.rowId);
	const c0 = axes.columnIds.indexOf(selection.anchor.columnId);
	const r1 = axes.rowIds.indexOf(selection.focus.rowId);
	const c1 = axes.columnIds.indexOf(selection.focus.columnId);
	if (r0 < 0 || c0 < 0 || r1 < 0 || c1 < 0) return null;
	return rangeOf({
		row: r0,
		col: c0
	}, {
		row: r1,
		col: c1
	});
}
const sameIds = (a, b) => a.length === b.length && a.every((id, i) => id === b[i]);
const DataGridUIContext = /* @__PURE__ */ React.createContext(null);
/** Holds a grid's UI state (search, filters, sort, paging, density, layout, columns, selection) for every part below it. Wrap `DataGridProvider` in it. */
function DataGridUIProvider({ defaultPageSize = 20, defaultSort = [], defaultFilters = [], defaultDensity = "comfortable", defaultLayoutId = "table", defaultHiddenColumns = [], defaultColumnOrder = [], defaultGroupByColumnId = null, cellSelection: cellSelectionProp, defaultCellSelection = null, onCellSelectionChange, rowMenuClassNames, editHint, columnMeaning, messages: messagesProp, children }) {
	const [search, setSearchState] = React.useState("");
	const [searchColumnIds, setSearchColumnIds] = React.useState(null);
	const toggleSearchColumn = React.useCallback((id) => {
		setSearchColumnIds((prev) => {
			const cur = prev ?? [];
			return cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id];
		});
	}, []);
	const [filters, setFiltersState] = React.useState(defaultFilters);
	const [sort, setSortState] = React.useState(defaultSort);
	const [pagination, setPagination] = React.useState({
		direction: "forward",
		cursor: null,
		page: 1
	});
	const searchRef = React.useRef(search);
	searchRef.current = search;
	const filtersRef = React.useRef(filters);
	filtersRef.current = filters;
	const sortRef = React.useRef(sort);
	sortRef.current = sort;
	const firstPage = React.useCallback(() => {
		setPagination({
			direction: "forward",
			cursor: null,
			page: 1
		});
	}, []);
	const setSearch = React.useCallback((next) => {
		if (next === searchRef.current) return;
		searchRef.current = next;
		setSearchState(next);
		firstPage();
	}, [firstPage]);
	const setFilters = React.useCallback((next) => {
		const value = typeof next === "function" ? next(filtersRef.current) : next;
		if (JSON.stringify(value) === JSON.stringify(filtersRef.current)) return;
		filtersRef.current = value;
		setFiltersState(value);
		firstPage();
	}, [firstPage]);
	const setSort = React.useCallback((next) => {
		const value = typeof next === "function" ? next(sortRef.current) : next;
		if (JSON.stringify(value) === JSON.stringify(sortRef.current)) return;
		sortRef.current = value;
		setSortState(value);
		firstPage();
	}, [firstPage]);
	const [pageSize, _setPageSize] = React.useState(defaultPageSize);
	const [selectedIds, setSelectedIds] = React.useState([]);
	const [hiddenColumns, setHiddenColumns] = React.useState(defaultHiddenColumns);
	const [columnOrder, setColumnOrder] = React.useState(defaultColumnOrder);
	const [columnSizes, setColumnSizes] = React.useState({});
	const [densityMode, setDensityMode] = React.useState(defaultDensity);
	const [autoDensity, setAutoDensity] = React.useState("comfortable");
	React.useEffect(() => {
		if (densityMode !== "auto" || typeof window === "undefined") return;
		const mql = window.matchMedia("(max-width: 767px)");
		const apply = () => setAutoDensity(mql.matches ? "compact" : "comfortable");
		apply();
		mql.addEventListener("change", apply);
		return () => mql.removeEventListener("change", apply);
	}, [densityMode]);
	const density = densityMode === "auto" ? autoDensity : densityMode;
	const setDensity = React.useCallback((d) => {
		setDensityMode(d);
	}, []);
	const [layoutId, setLayoutId] = React.useState(defaultLayoutId);
	const [viewId, setViewId] = React.useState(null);
	const [filterPickerOpen, setFilterPickerOpen] = React.useState(false);
	const [filterPickerInitialField, setFilterPickerInitialField] = React.useState(null);
	const [shortcutsHelpOpen, setShortcutsHelpOpen] = React.useState(false);
	const [detailRowId, setDetailRowId] = React.useState(null);
	const [groupByColumnId, setGroupByColumnId] = React.useState(defaultGroupByColumnId);
	const [collapsedGroups, setCollapsedGroups] = React.useState(/* @__PURE__ */ new Set());
	const toggleGroup = React.useCallback((key) => {
		setCollapsedGroups((prev) => {
			const next = new Set(prev);
			if (next.has(key)) next.delete(key);
			else next.add(key);
			return next;
		});
	}, []);
	const isGroupCollapsed = React.useCallback((key) => collapsedGroups.has(key), [collapsedGroups]);
	const collapseAllGroups = React.useCallback((keys) => setCollapsedGroups(new Set(keys)), []);
	const expandAllGroups = React.useCallback(() => setCollapsedGroups(/* @__PURE__ */ new Set()), []);
	const [expandedRowIds, setExpandedRowIds] = React.useState(/* @__PURE__ */ new Set());
	const toggleRowExpansion = React.useCallback((id) => {
		setExpandedRowIds((prev) => {
			const next = new Set(prev);
			if (next.has(id)) next.delete(id);
			else next.add(id);
			return next;
		});
	}, []);
	const isRowExpanded = React.useCallback((id) => expandedRowIds.has(id), [expandedRowIds]);
	const [bulkEditColumnId, setBulkEditColumnId] = React.useState(null);
	const openFilterFor = React.useCallback((fieldId) => {
		setFilterPickerInitialField(fieldId);
		setFilterPickerOpen(true);
	}, []);
	const setColumnSize = React.useCallback((id, width) => {
		setColumnSizes((prev) => ({
			...prev,
			[id]: width
		}));
	}, []);
	const resetColumnSizes = React.useCallback(() => setColumnSizes({}), []);
	const resetPagination = React.useCallback(() => {
		setPagination({
			direction: "forward",
			cursor: null,
			page: 1
		});
	}, []);
	const setPageSize = React.useCallback((n) => {
		_setPageSize(n);
		setPagination({
			direction: "forward",
			cursor: null,
			page: 1
		});
	}, []);
	const addFilter = React.useCallback((f) => {
		setFilters((prev) => [...prev, f]);
		setPagination({
			direction: "forward",
			cursor: null,
			page: 1
		});
	}, [setFilters]);
	const removeFilter = React.useCallback((id) => {
		setFilters((prev) => prev.filter((f) => f.id !== id));
	}, [setFilters]);
	const updateFilter = React.useCallback((id, patch) => {
		setFilters((prev) => prev.map((f) => f.id === id ? {
			...f,
			...patch
		} : f));
	}, [setFilters]);
	const clearFilters = React.useCallback(() => {
		setFilters([]);
		setSearch("");
		setPagination({
			direction: "forward",
			cursor: null,
			page: 1
		});
	}, [setFilters, setSearch]);
	const isSelected = React.useCallback((id) => selectedIds.includes(id), [selectedIds]);
	const toggleSelected = React.useCallback((id, value) => {
		setSelectedIds((prev) => {
			const has = prev.includes(id);
			const next = value ?? !has;
			if (next === has) return prev;
			return next ? [...prev, id] : prev.filter((x) => x !== id);
		});
	}, []);
	const toggleColumn = React.useCallback((id) => {
		setHiddenColumns((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
	}, []);
	const [cellSelection, setCellSelectionState] = useControllable(cellSelectionProp, defaultCellSelection, onCellSelectionChange);
	const cellSelectionRef = React.useRef(cellSelection);
	cellSelectionRef.current = cellSelection;
	const setCellSelection = React.useCallback((next) => {
		const cur = cellSelectionRef.current;
		if (next === cur || next && cur && next.anchor.rowId === cur.anchor.rowId && next.anchor.columnId === cur.anchor.columnId && next.focus.rowId === cur.focus.rowId && next.focus.columnId === cur.focus.columnId) return;
		cellSelectionRef.current = next;
		setCellSelectionState(next);
	}, [setCellSelectionState]);
	const clearCellSelection = React.useCallback(() => setCellSelection(null), [setCellSelection]);
	const cellResetKey = JSON.stringify([
		search,
		filters,
		sort,
		pagination.page,
		pagination.cursor,
		pageSize,
		groupByColumnId,
		columnOrder,
		hiddenColumns
	]);
	const lastCellResetKey = React.useRef(cellResetKey);
	React.useEffect(() => {
		if (lastCellResetKey.current === cellResetKey) return;
		lastCellResetKey.current = cellResetKey;
		setCellSelection(null);
	}, [cellResetKey, setCellSelection]);
	const [cellAxes, setCellAxesState] = React.useState(null);
	const setCellAxes = React.useCallback((axes) => {
		setCellAxesState((prev) => prev === axes || prev && axes && sameIds(prev.rowIds, axes.rowIds) && sameIds(prev.columnIds, axes.columnIds) ? prev : axes);
	}, []);
	const value = {
		search,
		setSearch,
		searchColumnIds,
		setSearchColumnIds,
		toggleSearchColumn,
		filters,
		setFilters,
		addFilter,
		removeFilter,
		updateFilter,
		clearFilters,
		sort,
		setSort,
		pagination,
		setPagination,
		pageSize,
		setPageSize,
		resetPagination,
		selectedIds,
		setSelectedIds,
		isSelected,
		toggleSelected,
		hiddenColumns,
		setHiddenColumns,
		toggleColumn,
		columnOrder,
		setColumnOrder,
		columnSizes,
		setColumnSizes,
		setColumnSize,
		resetColumnSizes,
		density,
		setDensity,
		densityMode,
		layoutId,
		setLayoutId,
		viewId,
		setViewId,
		filterPickerOpen,
		setFilterPickerOpen,
		filterPickerInitialField,
		setFilterPickerInitialField,
		openFilterFor,
		shortcutsHelpOpen,
		setShortcutsHelpOpen,
		detailRowId,
		setDetailRowId,
		groupByColumnId,
		setGroupByColumnId,
		collapsedGroups,
		toggleGroup,
		isGroupCollapsed,
		collapseAllGroups,
		expandAllGroups,
		expandedRowIds,
		toggleRowExpansion,
		isRowExpanded,
		setExpandedRowIds,
		bulkEditColumnId,
		setBulkEditColumnId,
		cellSelection,
		setCellSelection,
		clearCellSelection,
		selectedCellRange: React.useMemo(() => resolveCellRange(cellSelection, cellAxes), [cellSelection, cellAxes]),
		cellAxes,
		setCellAxes,
		rowMenuClassNames,
		editHint,
		columnMeaning,
		messages: React.useMemo(() => resolveDataGridMessages(messagesProp), [messagesProp])
	};
	return /* @__PURE__ */ jsx(DataGridUIContext.Provider, {
		value,
		children
	});
}
/**
* The nearest `DataGridUIProvider`'s `rowMenuClassNames`, or undefined outside one: the row menus read it themselves, so
* every row menu inside the provider gets it (a grid's rows, kanban cards, a `RowActionsMenu` of your own).
*/
function useProviderRowMenuClassNames() {
	return React.useContext(DataGridUIContext)?.rowMenuClassNames;
}
/** The nearest `DataGridUIProvider`'s `columnMeaning`, or undefined when it leaves it unset or outside one. */
function useProviderColumnMeaning() {
	return React.useContext(DataGridUIContext)?.columnMeaning;
}
/** The nearest `DataGridUIProvider`'s `editHint` as given, or undefined when it leaves it unset or outside one. */
function useProviderEditHint() {
	return React.useContext(DataGridUIContext)?.editHint;
}
/** Reads the nearest `DataGridUIProvider`'s UI state and setters; throws outside one. */
function useDataGridUI() {
	const ctx = React.useContext(DataGridUIContext);
	if (!ctx) throw new Error("useDataGridUI() must be used inside <DataGridUIProvider>");
	return ctx;
}
//#endregion
export { DataGridUIProvider, resolveCellRange, useDataGridUI, useProviderColumnMeaning, useProviderEditHint, useProviderRowMenuClassNames };
