"use client";
import { useDataGridPagination } from "../state/use-pagination.js";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { ChevronsLeft, ChevronsRight } from "lucide-react";
import { Button } from "@kitora/ui/button";
//#region src/ui/data-grid-first-last-buttons.tsx
/**
* <DataGridFirstLastButtons> — ⏮ ⏭ quick-jump controls.
*
* Works in both `paged` and `numbered` modes via the unified hook —
* `paged` mode jumps to the head (no cursor) for "first"; "last" is
* disabled in paged mode because cursor pagination has no notion of
* "the last cursor" without knowing totalCount + page sequence.
* `numbered` mode jumps to page 1 / totalPages.
*
* Returns null in `infinite` mode (no notion of "first" or "last" page).
*/
/** First-page and last-page buttons; renders nothing in `infinite` mode. */
function DataGridFirstLastButtons({ className, show = "both" }) {
	const p = useDataGridPagination();
	if (p.mode === "infinite") return null;
	const showFirst = show === "first" || show === "both";
	const showLast = show === "last" || show === "both";
	const canGoLast = p.mode === "numbered" && Number.isFinite(p.totalPages);
	return /* @__PURE__ */ jsxs("div", {
		className: cn("flex items-center gap-0.5", className),
		children: [showFirst ? /* @__PURE__ */ jsx(Button, {
			size: "xs",
			variant: "outline",
			onClick: p.goFirst,
			disabled: !p.hasPrev,
			"aria-label": "First page",
			children: /* @__PURE__ */ jsx(ChevronsLeft, {
				className: "size-3.5 rtl:rotate-180",
				"aria-hidden": true
			})
		}) : null, showLast ? /* @__PURE__ */ jsx(Button, {
			size: "xs",
			variant: "outline",
			onClick: p.mode === "numbered" ? p.goLast : void 0,
			disabled: !canGoLast || !p.hasNext,
			"aria-label": "Last page",
			children: /* @__PURE__ */ jsx(ChevronsRight, {
				className: "size-3.5 rtl:rotate-180",
				"aria-hidden": true
			})
		}) : null]
	});
}
//#endregion
export { DataGridFirstLastButtons };
