"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGrid } from "../provider.js";
import { pageSizeChoices } from "./page-size-choices.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { PaginationPageSize } from "@kitora/ui/pagination";
//#region src/ui/data-grid-pagination.tsx
/** Prev/next pagination with a page-size picker and a row range, for `paged` mode. */
function DataGridPagination({ pageSizeOptions = [
	10,
	20,
	50,
	100
], showRange = true }) {
	const { rows, pageInfo, totalCount, fetching } = useDataGrid();
	const { pagination, setPagination, pageSize, setPageSize } = useDataGridUI();
	const goNext = () => {
		if (!pageInfo.hasNextPage || !pageInfo.endCursor) return;
		setPagination({
			direction: "forward",
			cursor: pageInfo.endCursor,
			page: pagination.page + 1
		});
	};
	const goPrev = () => {
		if (!pageInfo.hasPreviousPage || !pageInfo.startCursor) return;
		setPagination({
			direction: "backward",
			cursor: pageInfo.startCursor,
			page: Math.max(1, pagination.page - 1)
		});
	};
	const start = rows.length === 0 ? 0 : (pagination.page - 1) * pageSize + 1;
	const end = (pagination.page - 1) * pageSize + rows.length;
	return /* @__PURE__ */ jsxs("div", {
		className: "flex items-center justify-between gap-3 border-t border-border bg-surface-1 px-3 py-2",
		children: [
			/* @__PURE__ */ jsx(PaginationPageSize, {
				label: "Rows per page",
				value: pageSize,
				onValueChange: setPageSize,
				options: pageSizeChoices(pageSizeOptions, pageSize),
				className: "text-[12px]"
			}),
			showRange ? /* @__PURE__ */ jsx("div", {
				className: "font-mono text-[11px] text-muted-foreground",
				children: /* @__PURE__ */ jsxs("bdi", {
					dir: "ltr",
					children: [
						start,
						"–",
						end,
						totalCount != null ? /* @__PURE__ */ jsxs(Fragment, { children: [" of ", totalCount] }) : null
					]
				})
			}) : /* @__PURE__ */ jsx("div", {}),
			/* @__PURE__ */ jsxs("div", {
				className: "flex items-center gap-1",
				children: [/* @__PURE__ */ jsx(Button, {
					size: "icon-xs",
					variant: "outline",
					onClick: goPrev,
					disabled: !pageInfo.hasPreviousPage || fetching,
					"aria-label": "Previous page",
					children: /* @__PURE__ */ jsx(ChevronLeft, { className: "rtl:rotate-180" })
				}), /* @__PURE__ */ jsx(Button, {
					size: "icon-xs",
					variant: "outline",
					onClick: goNext,
					disabled: !pageInfo.hasNextPage || fetching,
					"aria-label": "Next page",
					children: /* @__PURE__ */ jsx(ChevronRight, { className: "rtl:rotate-180" })
				})]
			})
		]
	});
}
//#endregion
export { DataGridPagination };
