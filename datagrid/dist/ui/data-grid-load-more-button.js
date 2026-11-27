"use client";
import { useDataGridPagination } from "../state/use-pagination.js";
import "react";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Loader2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
//#region src/ui/data-grid-load-more-button.tsx
/** A "Load more" button for `infinite` mode, the click-driven version of `DataGridInfiniteAnchor`; renders nothing in other modes. */
function DataGridLoadMoreButton({ direction = "down", className, children, endSlot }) {
	const p = useDataGridPagination();
	if (p.mode !== "infinite") return null;
	const hasMore = p.hasMore[direction];
	const loading = p.loadingMore[direction];
	if (!hasMore) return endSlot != null ? /* @__PURE__ */ jsx("div", {
		className: cn("flex w-full items-center justify-center py-3 text-xs text-muted-foreground", className),
		children: endSlot
	}) : null;
	return /* @__PURE__ */ jsx("div", {
		className: cn("flex w-full items-center justify-center py-3", className),
		children: /* @__PURE__ */ jsx(Button, {
			size: "xs",
			variant: "outline",
			disabled: loading,
			onClick: () => p.loadMore(direction),
			children: typeof children === "function" ? children({ loading }) : children != null ? children : loading ? /* @__PURE__ */ jsxs("span", {
				className: "inline-flex items-center gap-2",
				children: [/* @__PURE__ */ jsx(Loader2, {
					className: "size-3.5 animate-spin",
					"aria-hidden": true
				}), "Loading…"]
			}) : direction === "down" ? "Load more" : "Load earlier"
		})
	});
}
//#endregion
export { DataGridLoadMoreButton };
