"use client";
import { pagerSlots } from "../core/media.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { cn } from "@kitora/ui/utils";
import { Button } from "@kitora/ui/button";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem } from "@kitora/ui/pagination";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@kitora/ui/select";
//#region src/ui/pager.tsx
/** Sizes the shared ellipsis to this pager's 24px row (the part defaults to a 32px square). */
const ELLIPSIS_CLASS = "h-6 w-5 [&_svg]:size-3.5";
/** The pager row under a list. */
function Pager({ page, onPage, pageSize, pageSizes, onPageSize, className }) {
	const { page: current, pageCount } = page;
	return /* @__PURE__ */ jsxs(Pagination, {
		"aria-label": "Pagination",
		className: cn("mx-0 w-auto justify-start items-center gap-2 text-[12px] text-muted-foreground", className),
		children: [
			/* @__PURE__ */ jsx("span", {
				className: "tabular-nums",
				children: /* @__PURE__ */ jsxs("bdi", { children: [
					page.total === 0 ? "0" : `${page.from}–${page.to}`,
					" of ",
					page.total
				] })
			}),
			pageSizes && onPageSize ? /* @__PURE__ */ jsxs(Select, {
				items: pageSizes.map((s) => ({
					value: s,
					label: `${s} / page`
				})),
				value: pageSize,
				onValueChange: (next) => next !== null && onPageSize(next),
				children: [/* @__PURE__ */ jsx(SelectTrigger, {
					size: "sm",
					"aria-label": "Rows per page",
					className: "gap-1 ps-1.5 pe-1 text-[12px] tabular-nums data-[size=sm]:h-6",
					children: /* @__PURE__ */ jsx(SelectValue, {})
				}), /* @__PURE__ */ jsx(SelectContent, {
					alignItemWithTrigger: false,
					className: "text-[12px]",
					children: pageSizes.map((s) => /* @__PURE__ */ jsxs(SelectItem, {
						value: s,
						className: "tabular-nums",
						children: [s, " / page"]
					}, s))
				})]
			}) : null,
			/* @__PURE__ */ jsxs(PaginationContent, {
				className: "ms-auto",
				children: [
					/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "icon-xs",
						variant: "ghost",
						"aria-label": "First page",
						disabled: current <= 1,
						onClick: () => onPage(1),
						children: /* @__PURE__ */ jsx(ChevronsLeft, { className: "rtl:rotate-180" })
					}) }),
					/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "icon-xs",
						variant: "ghost",
						"aria-label": "Previous page",
						disabled: current <= 1,
						onClick: () => onPage(current - 1),
						children: /* @__PURE__ */ jsx(ChevronLeft, { className: "rtl:rotate-180" })
					}) }),
					pagerSlots(current, pageCount).map((slot, i) => slot === "gap" ? /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(PaginationEllipsis, { className: ELLIPSIS_CLASS }) }, `gap-${i}`) : /* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "xs",
						variant: slot === current ? "default" : "ghost",
						"aria-current": slot === current ? "page" : void 0,
						onClick: () => onPage(slot),
						className: "min-w-6 px-1 tabular-nums",
						children: slot
					}) }, slot)),
					/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "icon-xs",
						variant: "ghost",
						"aria-label": "Next page",
						disabled: current >= pageCount,
						onClick: () => onPage(current + 1),
						children: /* @__PURE__ */ jsx(ChevronRight, { className: "rtl:rotate-180" })
					}) }),
					/* @__PURE__ */ jsx(PaginationItem, { children: /* @__PURE__ */ jsx(Button, {
						type: "button",
						size: "icon-xs",
						variant: "ghost",
						"aria-label": "Last page",
						disabled: current >= pageCount,
						onClick: () => onPage(pageCount),
						children: /* @__PURE__ */ jsx(ChevronsRight, { className: "rtl:rotate-180" })
					}) })
				]
			})
		]
	});
}
//#endregion
export { Pager };
