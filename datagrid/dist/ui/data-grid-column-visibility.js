"use client";
import { useDataGridUI } from "../ui-provider.js";
import { hasDescription } from "./column-description.js";
import { columnMeaningLine } from "./column-help.js";
import { Fragment, jsx, jsxs } from "react/jsx-runtime";
import { TruncatedText } from "@kitora/ui/truncate";
import { Columns3, EyeOff } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuItemDescription, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
//#region src/ui/data-grid-column-visibility.tsx
/**
* Column visibility menu — toggles which columns appear. Skips any column
* marked `meta.hideable === false`. A column's meaning shows as its second line (and its item's description): its
* `meta.description`, else the body of its `meta.help`.
*/
function DataGridColumnVisibility({ columns }) {
	const { hiddenColumns, toggleColumn, setHiddenColumns } = useDataGridUI();
	const hideable = columns.filter((c) => c.meta?.hideable !== false);
	const hiddenCount = hideable.filter((c) => hiddenColumns.includes(c.id)).length;
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsxs(Button, {
			size: "sm",
			variant: "outline",
			children: [
				/* @__PURE__ */ jsx(Columns3, {}),
				"Columns",
				hiddenCount > 0 ? /* @__PURE__ */ jsxs("span", {
					className: "ms-1 font-mono text-[10px] text-muted-foreground",
					children: [
						hideable.length - hiddenCount,
						"/",
						hideable.length
					]
				}) : null
			]
		})
	}), /* @__PURE__ */ jsxs(DropdownMenuContent, {
		align: "end",
		className: "w-56",
		children: [
			/* @__PURE__ */ jsx(DropdownMenuGroup, { children: /* @__PURE__ */ jsx(DropdownMenuLabel, { children: "Toggle columns" }) }),
			hideable.map((col) => {
				const hidden = hiddenColumns.includes(col.id);
				const meaning = columnMeaningLine(col.meta?.description, col.meta?.help);
				return /* @__PURE__ */ jsxs(DropdownMenuItem, {
					onClick: (e) => {
						e.preventDefault();
						toggleColumn(col.id);
					},
					children: [/* @__PURE__ */ jsxs("span", {
						className: "flex min-w-0 flex-1 flex-col",
						children: [/* @__PURE__ */ jsx(TruncatedText, {
							className: "block",
							children: col.meta?.label ?? (typeof col.header === "string" ? col.header : col.id)
						}), hasDescription(meaning) ? /* @__PURE__ */ jsx(DropdownMenuItemDescription, {
							"data-slot": "column-visibility-description",
							children: meaning
						}) : null]
					}), hidden ? /* @__PURE__ */ jsx(EyeOff, { className: "ms-2 size-3 text-muted-foreground" }) : null]
				}, col.id);
			}),
			hiddenCount > 0 ? /* @__PURE__ */ jsxs(Fragment, { children: [/* @__PURE__ */ jsx(DropdownMenuSeparator, {}), /* @__PURE__ */ jsx(DropdownMenuItem, {
				onClick: () => setHiddenColumns([]),
				children: "Show all"
			})] }) : null
		]
	})] });
}
//#endregion
export { DataGridColumnVisibility };
