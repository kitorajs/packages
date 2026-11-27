"use client";
import { useDataGridUI } from "../ui-provider.js";
import { cn } from "@kitora/ui/utils";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { Group, X } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
//#region src/ui/data-grid-group-by.tsx
/**
* Toolbar dropdown to pick which column rows are grouped by. Eligible
* columns are those with `meta.groupable` (or `meta.sortFieldId` as a
* proxy for "enum-y field"). "None" clears.
*/
function DataGridGroupBy({ columns }) {
	const { groupByColumnId, setGroupByColumnId } = useDataGridUI();
	const eligible = columns.filter((c) => c.meta?.groupable === true || !!c.meta?.sortFieldId);
	if (eligible.length === 0) return null;
	const active = columns.find((c) => c.id === groupByColumnId);
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsxs(Button, {
			variant: "outline",
			size: "sm",
			className: "h-7 gap-1.5 px-2 text-xs",
			children: [/* @__PURE__ */ jsx(Group, { className: "size-3" }), active ? /* @__PURE__ */ jsxs(Fragment, { children: ["Group: ", active.meta?.label ?? labelFromHeader(active)] }) : "Group by"]
		})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "end",
		className: "min-w-44 p-0.5",
		children: [
			/* @__PURE__ */ jsx(DropdownMenuGroup, { children: /* @__PURE__ */ jsx(DropdownMenuLabel, {
				className: "px-2 py-1 text-[10px] uppercase tracking-wider text-muted-foreground",
				children: "Group by"
			}) }),
			/* @__PURE__ */ jsxs(DropdownMenuItem, {
				className: cn("h-7 gap-1.5 px-2 py-0 text-xs", !groupByColumnId && "bg-accent"),
				onClick: () => setGroupByColumnId(null),
				children: [/* @__PURE__ */ jsx(X, { className: "size-3" }), "None"]
			}),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, { className: "my-0.5" }),
			eligible.map((c) => /* @__PURE__ */ jsx(DropdownMenuItem, {
				className: cn("h-7 gap-1.5 px-2 py-0 text-xs", groupByColumnId === c.id && "bg-accent"),
				onClick: () => setGroupByColumnId(c.id),
				children: c.meta?.label ?? labelFromHeader(c)
			}, c.id))
		]
	})] });
}
function labelFromHeader(col) {
	if (typeof col.header === "string") return col.header;
	return col.id;
}
//#endregion
export { DataGridGroupBy };
