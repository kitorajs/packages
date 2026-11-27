"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import { DataGrid } from "./data-grid.js";
import * as React from "react";
import { Fragment, jsx } from "react/jsx-runtime";
//#region src/ui/data-grid-view.tsx
/**
* <DataGridView> — picks the active layout based on `ui.layoutId`.
*
*   • `'table'` (default) → forwards every prop to <DataGrid>
*   • any other id → calls `layout.render(ctx)` with a prebuilt
*     `LayoutCtx<TRow>` (rows, visible columns, selection, density,
*     row-action hooks, accent, click handler, empty/loading states)
*
* Layouts are pluggable — `cardsLayout()` and `kanbanLayout()` are
* built-in, callers can write their own. See the "Layouts" docs page (/kits/datagrid/docs/layouts).
*/
/**
* Renders the active layout based on `useDataGridUI().layoutId`.
*
* - `'table'` (default) → forwards every prop to `<DataGrid>`
* - any other id → calls the matching layout's `render(ctx)` with a
*   prebuilt `LayoutCtx`
*/
function DataGridView(props) {
	const { columns, layouts = [], leftActions, rightActions, leftMenuActions, rightMenuActions, contextMenuActions, rowAccent, onRowClick, ...rest } = props;
	const { layoutId } = useDataGridUI();
	if (layoutId === "table" || !layouts.find((l) => l.id === layoutId)) return /* @__PURE__ */ jsx(DataGrid, {
		...rest,
		columns,
		leftActions,
		rightActions,
		leftMenuActions,
		rightMenuActions,
		contextMenuActions,
		onRowClick
	});
	return /* @__PURE__ */ jsx(NonTableLayout, {
		layouts,
		columns,
		leftActions,
		rightActions,
		rightMenuActions,
		contextMenuActions,
		rowAccent,
		onRowClick
	});
}
function NonTableLayout(props) {
	const { rows, loading: isLoading, fetching, getRowId } = useDataGrid();
	const { selectedIds, isSelected, toggleSelected, hiddenColumns, columnOrder, density, layoutId, search, filters } = useDataGridUI();
	const visible = React.useMemo(() => {
		return (columnOrder.length ? props.columns.toSorted((a, b) => {
			const ai = columnOrder.indexOf(a.id);
			const bi = columnOrder.indexOf(b.id);
			if (ai === -1 && bi === -1) return 0;
			if (ai === -1) return 1;
			if (bi === -1) return -1;
			return ai - bi;
		}) : props.columns).filter((c) => !hiddenColumns.includes(c.id));
	}, [
		props.columns,
		columnOrder,
		hiddenColumns
	]);
	const layout = props.layouts.find((l) => l.id === layoutId);
	if (!layout) return null;
	const ctx = {
		rows,
		columns: visible,
		loading: isLoading,
		fetching,
		isFiltered: !!search || filters.length > 0,
		getRowId,
		density,
		emptyState: /* @__PURE__ */ jsx(EmptyState, {}),
		loadingState: /* @__PURE__ */ jsx(LoadingState, {}),
		selectedIds,
		isSelected,
		toggleSelected,
		onRowClick: props.onRowClick,
		rowAccent: props.rowAccent,
		leftActions: props.leftActions,
		rightActions: props.rightActions,
		rightMenuActions: props.rightMenuActions,
		contextMenuActions: props.contextMenuActions
	};
	return /* @__PURE__ */ jsx(Fragment, { children: layout.render(ctx) });
}
function EmptyState() {
	return /* @__PURE__ */ jsx("div", {
		className: "rounded-lg border border-dashed border-border bg-card px-6 py-12 text-center text-sm text-muted-foreground",
		children: "No rows"
	});
}
function LoadingState() {
	return /* @__PURE__ */ jsx("div", {
		className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
		children: Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ jsx("div", { className: "h-32 animate-pulse rounded-lg border border-border bg-card" }, i))
	});
}
//#endregion
export { DataGridView };
