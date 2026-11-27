"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import { useDataGridPagination } from "../state/use-pagination.js";
import "react";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
//#region src/ui/data-grid-pagination-status.tsx
/** A mode-aware status readout: "Showing 21–40 of 213", "Page 3 of 27 · 530 results" or "Loaded 90 of 800". */
function DataGridPaginationStatus({ className, format }) {
	const p = useDataGridPagination();
	const grid = useDataGrid();
	const ui = useDataGridUI();
	const rowsLen = grid.rows.length;
	const parts = (() => {
		if (p.mode === "paged") {
			const start = rowsLen === 0 ? 0 : (ui.pagination.page - 1) * ui.pageSize + 1;
			const end = (ui.pagination.page - 1) * ui.pageSize + rowsLen;
			return {
				mode: "paged",
				page: ui.pagination.page,
				totalPages: p.totalCount != null ? Math.max(1, Math.ceil(p.totalCount / Math.max(1, ui.pageSize))) : null,
				pageSize: ui.pageSize,
				rangeStart: start,
				rangeEnd: end,
				totalCount: p.totalCount,
				loadedCount: rowsLen
			};
		}
		if (p.mode === "numbered") {
			const start = rowsLen === 0 ? 0 : (p.page - 1) * p.pageSize + 1;
			const end = (p.page - 1) * p.pageSize + rowsLen;
			return {
				mode: "numbered",
				page: p.page,
				totalPages: Number.isFinite(p.totalPages) ? p.totalPages : null,
				pageSize: p.pageSize,
				rangeStart: start,
				rangeEnd: end,
				totalCount: p.totalCount,
				loadedCount: rowsLen
			};
		}
		return {
			mode: "infinite",
			page: null,
			totalPages: null,
			pageSize: p.pageSize,
			rangeStart: null,
			rangeEnd: null,
			totalCount: p.totalCount,
			loadedCount: rowsLen
		};
	})();
	const rendered = format != null ? format(parts) : defaultFormat(parts);
	return /* @__PURE__ */ jsx("span", {
		className: cn("inline-flex items-center text-[11px] tabular-nums text-muted-foreground", className),
		"data-pagination-mode": parts.mode,
		children: rendered
	});
}
function defaultFormat(p) {
	if (p.mode === "infinite") {
		if (p.totalCount != null) return `Loaded ${p.loadedCount} of ${p.totalCount}`;
		return `Loaded ${p.loadedCount}`;
	}
	if (p.mode === "numbered") {
		const tail = p.totalCount != null ? ` · ${p.totalCount} results` : "";
		const pages = p.totalPages != null ? ` of ${p.totalPages}` : "";
		return `Page ${p.page}${pages}${tail}`;
	}
	if (p.totalCount != null) return `Showing ${p.rangeStart}–${p.rangeEnd} of ${p.totalCount}`;
	return `Showing ${p.rangeStart}–${p.rangeEnd}`;
}
//#endregion
export { DataGridPaginationStatus };
