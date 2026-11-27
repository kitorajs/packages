"use client";
import { useDataGridUI } from "../ui-provider.js";
import { jsx, jsxs } from "react/jsx-runtime";
import { Search } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
//#region src/ui/data-grid-search-columns.tsx
/**
* <DataGridSearchColumns> — popover that lets the user pick which
* columns the search query targets. Lists every column where
* `meta.searchable: true`. Mirrors the `<DataGridColumnVisibility>`
* pattern.
*
* State lives in `useDataGridUI().searchColumnIds`:
*   • `null` → adapter default (all `searchable` columns)
*   • `[]`   → search nothing (no rows match a non-empty query)
*   • `['name', 'email']` → search just those two
*/
/** A "Fields" menu that picks which searchable columns the search query targets; renders nothing without searchable columns. */
function DataGridSearchColumns({ columns }) {
	const { searchColumnIds, toggleSearchColumn, setSearchColumnIds } = useDataGridUI();
	const searchable = columns.filter((c) => c.meta?.searchable);
	if (!searchable.length) return null;
	const allOn = searchColumnIds === null;
	const selected = new Set(searchColumnIds ?? searchable.map((c) => c.id));
	const activeCount = allOn ? searchable.length : selected.size;
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsxs(Button, {
			size: "sm",
			variant: "outline",
			"aria-label": "Search columns",
			title: "Choose which columns to search",
			children: [
				/* @__PURE__ */ jsx(Search, {}),
				"Fields",
				/* @__PURE__ */ jsxs("span", {
					className: "ms-1 font-mono text-[10px] text-muted-foreground",
					children: [
						activeCount,
						"/",
						searchable.length
					]
				})
			]
		})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "end",
		className: "w-56",
		children: [
			/* @__PURE__ */ jsx(DropdownMenuGroup, { children: /* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Search in" }) }),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			searchable.map((col) => {
				const checked = selected.has(col.id);
				const label = col.meta?.label ?? (typeof col.header === "string" ? col.header : col.id);
				return /* @__PURE__ */ jsx(DropdownMenuCheckboxItem, {
					checked,
					onCheckedChange: () => {
						if (allOn) setSearchColumnIds(searchable.map((c) => c.id).filter((id) => id !== col.id));
						else toggleSearchColumn(col.id);
					},
					onSelect: (e) => e.preventDefault(),
					children: label
				}, col.id);
			}),
			/* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
			/* @__PURE__ */ jsx(DropdownMenuCheckboxItem, {
				checked: allOn,
				onCheckedChange: () => setSearchColumnIds(null),
				onSelect: (e) => e.preventDefault(),
				children: "All fields"
			})
		]
	})] });
}
//#endregion
export { DataGridSearchColumns };
