"use client";
import { useDataGrid } from "../provider.js";
import { useDataGridInfiniteScrollSentinel } from "../state/use-infinite-scroll.js";
import "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Loader2 } from "lucide-react";
//#region src/ui/data-grid-infinite-anchor.tsx
/**
* A sentinel at one end of the rows that loads the next page in `infinite` mode when it scrolls into view, with a loading spinner and an end-of-list note.
*/
function DataGridInfiniteAnchor({ direction, rootRef, rootMargin, children, endSlot, className }) {
	const { infinite, paginationMode, loading, rows } = useDataGrid();
	const hasMore = infinite.hasMore[direction];
	const loadingMore = infinite.loadingMore[direction];
	const sentinelRef = useDataGridInfiniteScrollSentinel({
		enabled: paginationMode === "infinite" && hasMore && !loadingMore,
		onTrigger: () => infinite.loadMore(direction),
		rootRef,
		rootMargin
	});
	if (paginationMode !== "infinite") return null;
	const endContent = endSlot ?? (direction === "down" && !loading && rows.length > 0 ? /* @__PURE__ */ jsx("span", { children: "End of list" }) : null);
	return /* @__PURE__ */ jsx("div", {
		ref: sentinelRef,
		"data-direction": direction,
		"data-loading": loadingMore || void 0,
		className: cn("flex w-full items-center justify-center text-xs text-muted-foreground", (hasMore || endContent != null) && "py-3", className),
		children: hasMore ? loadingMore ? children ?? /* @__PURE__ */ jsxs("span", {
			className: "inline-flex items-center gap-2",
			children: [/* @__PURE__ */ jsx(Loader2, {
				className: "size-3.5 animate-spin",
				"aria-hidden": true
			}), "Loading more…"]
		}) : /* @__PURE__ */ jsx("span", {
			className: "opacity-0",
			children: "·"
		}) : endContent
	});
}
//#endregion
export { DataGridInfiniteAnchor };
