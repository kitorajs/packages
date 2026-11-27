"use client";
import { useDataGridUI } from "../ui-provider.js";
import { readUrlState, writeUrlState } from "./url-codec.js";
import * as React from "react";
//#region src/state/use-url-sync.ts
/**
* Two-way sync between `useDataGridUI()` and `window.location.search`.
*
*   - On mount: reads current querystring into the UI provider.
*   - On state change: writes the live state back via `replaceState`.
*   - On popstate (browser back / forward): re-reads.
*
* Drop into the page once. Pairs with `<DataGridUIProvider>` /
* `<DataGridProvider>` — must be a child of both.
*/
function useDataGridUrlSync(options = {}) {
	const { enabled = true, mode = "replace" } = options;
	const ui = useDataGridUI();
	const restoredRef = React.useRef(false);
	const latestRef = React.useRef({
		ui,
		options
	});
	latestRef.current = {
		ui,
		options
	};
	React.useEffect(() => {
		if (!enabled || typeof window === "undefined") return;
		const { ui, options } = latestRef.current;
		const params = new URLSearchParams(window.location.search);
		const next = readUrlState(params, options);
		if (next.search !== void 0) ui.setSearch(next.search);
		if (next.filters !== void 0) ui.setFilters(next.filters);
		if (next.sort !== void 0) ui.setSort(next.sort);
		if (next.pagination !== void 0) ui.setPagination(next.pagination);
		if (next.pageSize !== void 0) ui.setPageSize(next.pageSize);
		if (next.viewId !== void 0) ui.setViewId(next.viewId);
		if (next.hiddenColumns !== void 0) ui.setHiddenColumns(next.hiddenColumns);
		if (next.columnOrder !== void 0) ui.setColumnOrder(next.columnOrder);
		if (next.density !== void 0) ui.setDensity(next.density);
		if (next.layoutId !== void 0) ui.setLayoutId(next.layoutId);
		restoredRef.current = true;
		const onPop = () => {
			const { ui, options } = latestRef.current;
			const p = new URLSearchParams(window.location.search);
			const s = readUrlState(p, options);
			if (s.search !== void 0) ui.setSearch(s.search);
			if (s.filters !== void 0) ui.setFilters(s.filters);
			if (s.sort !== void 0) ui.setSort(s.sort);
			if (s.pagination !== void 0) ui.setPagination(s.pagination);
			if (s.pageSize !== void 0) ui.setPageSize(s.pageSize);
			if (s.viewId !== void 0) ui.setViewId(s.viewId);
			if (s.hiddenColumns !== void 0) ui.setHiddenColumns(s.hiddenColumns);
			if (s.columnOrder !== void 0) ui.setColumnOrder(s.columnOrder);
			if (s.density !== void 0) ui.setDensity(s.density);
			if (s.layoutId !== void 0) ui.setLayoutId(s.layoutId);
		};
		window.addEventListener("popstate", onPop);
		return () => window.removeEventListener("popstate", onPop);
	}, [enabled]);
	const writeKey = JSON.stringify([
		ui.search,
		ui.filters,
		ui.sort,
		ui.pagination.page,
		ui.pageSize,
		ui.viewId,
		ui.hiddenColumns,
		ui.columnOrder,
		ui.columnSizes,
		ui.density,
		ui.layoutId
	]);
	React.useEffect(() => {
		if (!enabled || typeof window === "undefined" || !restoredRef.current) return;
		const { ui, options } = latestRef.current;
		const params = new URLSearchParams(window.location.search);
		const full = {
			search: ui.search,
			filters: ui.filters,
			sort: ui.sort,
			pagination: ui.pagination,
			pageSize: ui.pageSize,
			viewId: ui.viewId,
			hiddenColumns: ui.hiddenColumns,
			columnOrder: ui.columnOrder,
			density: ui.density,
			layoutId: ui.layoutId
		};
		writeUrlState(params, full, options);
		const next = `${window.location.pathname}?${params.toString()}${window.location.hash}`;
		if (mode === "push") window.history.pushState(null, "", next);
		else window.history.replaceState(null, "", next);
	}, [
		enabled,
		mode,
		writeKey
	]);
}
//#endregion
export { useDataGridUrlSync };
