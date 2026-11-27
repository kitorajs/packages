"use client";
import { useDataGridPagination } from "../state/use-pagination.js";
import "react";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
import { PaginationJumpToPage } from "@kitora/ui/pagination";
//#region src/ui/data-grid-jump-to-page.tsx
const DEFAULT_LABEL = "Go to page";
/** A "Go to page" number field for `numbered` mode; renders nothing in other modes. */
function DataGridJumpToPage({ className, label = DEFAULT_LABEL }) {
	const p = useDataGridPagination();
	if (p.mode !== "numbered") return null;
	return /* @__PURE__ */ jsx(PaginationJumpToPage, {
		totalPages: p.totalPages,
		page: p.page,
		onJump: p.goPage,
		label: label ?? /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: DEFAULT_LABEL
		}),
		className: cn("text-[12px]", className)
	});
}
//#endregion
export { DataGridJumpToPage };
