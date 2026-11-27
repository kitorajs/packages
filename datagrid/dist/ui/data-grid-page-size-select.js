"use client";
import { useDataGridUI } from "../ui-provider.js";
import { pageSizeChoices } from "./page-size-choices.js";
import "react";
import { cn } from "@kitora/ui/utils";
import { jsx } from "react/jsx-runtime";
import { PaginationPageSize } from "@kitora/ui/pagination";
//#region src/ui/data-grid-page-size-select.tsx
const DEFAULT_OPTIONS = [
	10,
	20,
	50,
	100
];
const DEFAULT_LABEL = "Per page";
/** A rows-per-page picker for every pagination mode, wired to the UI state's `pageSize`. */
function DataGridPageSizeSelect({ options = DEFAULT_OPTIONS, label = DEFAULT_LABEL, className }) {
	const { pageSize, setPageSize } = useDataGridUI();
	return /* @__PURE__ */ jsx(PaginationPageSize, {
		value: pageSize,
		onValueChange: setPageSize,
		options: pageSizeChoices(options, pageSize),
		label: label ?? /* @__PURE__ */ jsx("span", {
			className: "sr-only",
			children: DEFAULT_LABEL
		}),
		className: cn("text-[12px]", className)
	});
}
//#endregion
export { DataGridPageSizeSelect };
