"use client";
import { useDataGridPagination } from "../state/use-pagination.js";
import "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@kitora/ui/pagination";
import { paginationRange } from "@kitora/primitives/core";
//#region src/ui/data-grid-numbered-pagination.tsx
/** Page-number pagination (prev, 1 2 3 … N, next) for `numbered` mode; renders nothing in other modes. */
function DataGridNumberedPagination({ siblingCount = 7, className, PageChip = DefaultPageChip }) {
	const p = useDataGridPagination();
	if (p.mode !== "numbered") return null;
	const items = computePageItems(p.page, p.totalPages, siblingCount);
	return /* @__PURE__ */ jsxs(Pagination, {
		"aria-label": "Pagination",
		className: cn("mx-0 w-auto flex-wrap justify-start items-center gap-1 text-[12px]", className),
		children: [/* @__PURE__ */ jsxs(PaginationContent, {
			className: "gap-0.5",
			children: [
				/* @__PURE__ */ jsx(PaginationItem, {
					className: "me-0.5",
					children: /* @__PURE__ */ jsxs(Button, {
						size: "xs",
						variant: "outline",
						disabled: !p.hasPrev,
						onClick: p.goPrev,
						"aria-label": "Previous page",
						children: [/* @__PURE__ */ jsx(ChevronLeft, {
							className: "size-3.5 rtl:rotate-180",
							"aria-hidden": true
						}), "Prev"]
					})
				}),
				items.map((it, i) => it === "…" ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationEllipsis, { className: "h-6 w-auto px-0.5 text-muted-foreground [&_svg]:size-3" }) }, `gap-${i}`) : /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PageChip, {
					page: it,
					isCurrent: it === p.page,
					onClick: () => p.goPage(it)
				}) }, it)),
				/* @__PURE__ */ jsx(PaginationItem, {
					className: "ms-0.5",
					children: /* @__PURE__ */ jsxs(Button, {
						size: "xs",
						variant: "outline",
						disabled: !p.hasNext,
						onClick: p.goNext,
						"aria-label": "Next page",
						children: ["Next", /* @__PURE__ */ jsx(ChevronRight, {
							className: "size-3.5 rtl:rotate-180",
							"aria-hidden": true
						})]
					})
				})
			]
		}), Number.isFinite(p.totalPages) ? /* @__PURE__ */ jsxs("span", {
			className: "ms-2 text-[11px] tabular-nums text-muted-foreground",
			children: [
				"Page ",
				p.page,
				" of ",
				p.totalPages
			]
		}) : null]
	});
}
function DefaultPageChip({ page, isCurrent, onClick }) {
	return /* @__PURE__ */ jsx(Button, {
		size: "xs",
		variant: isCurrent ? "default" : "outline",
		"aria-current": isCurrent ? "page" : void 0,
		onClick,
		className: "min-w-7 px-2 font-mono tabular-nums",
		children: page
	});
}
/**
* The chips for `page` of `totalPages`, from the shared pagination model (`paginationRange` in
* `@kitora/primitives/core`, the same maths the ui `PaginationControl` and `usePagination` use), with both
* ellipses written as `'…'`. `siblingCount` keeps this pager's meaning, the TOTAL number of chips (7 by default):
* it maps to one boundary page at each end and `floor((siblingCount - 5) / 2)` pages either side of the current
* one, so the pager keeps a constant width wherever the current page is.
*
* Examples (siblingCount = 7):
*   p=1, total=50  →  [1, 2, 3, 4, 5, …, 50]
*   p=25, total=50 →  [1, …, 24, 25, 26, …, 50]
*   p=50, total=50 →  [1, …, 46, 47, 48, 49, 50]
*   total=4        →  [1, 2, 3, 4] (no ellipses needed)
*   total unknown  →  a window around the page plus a trailing `…`
*/
function computePageItems(page, totalPages, siblingCount) {
	return paginationRange({
		page,
		totalPages,
		boundaryCount: 1,
		siblingCount: Math.max(0, Math.floor((siblingCount - 5) / 2))
	}).map((item) => typeof item === "number" ? item : "…");
}
//#endregion
export { DataGridNumberedPagination, computePageItems };
