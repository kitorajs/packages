"use client";
import { useDataGrid } from "../provider.js";
import { downloadCsv, downloadJson, downloadMarkdown } from "./csv.js";
import * as React from "react";
import { jsx, jsxs } from "react/jsx-runtime";
import { Download, Loader2 } from "lucide-react";
import { Button } from "@kitora/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@kitora/ui/dropdown-menu";
//#region src/toolbar/data-grid-export-button.tsx
const DOWNLOADERS = {
	csv: downloadCsv,
	json: downloadJson,
	markdown: downloadMarkdown
};
const EXTENSION = {
	csv: "csv",
	json: "json",
	markdown: "md"
};
const FORMAT_LABEL = {
	csv: "CSV",
	json: "JSON",
	markdown: "Markdown"
};
/**
* Adapter-driven export. Reads `rows` (current page), `totalCount`, and
* `fetchAll` from `useDataGrid()` — no caller wiring needed.
*
* Single format + mode → renders a plain button.
* Multiple formats / both modes → renders a dropdown with grouped items.
*/
function DataGridExportButton({ fields, filename = "export", mode = "both", formats = ["csv"], label = "Export", hideIcon, maxAllRows = 1e3 }) {
	const { rows, totalCount, fetching, fetchAll } = useDataGrid();
	const [busy, setBusy] = React.useState(false);
	const resolveName = React.useCallback((format) => {
		const raw = typeof filename === "function" ? filename() : filename;
		const ext = `.${EXTENSION[format]}`;
		return raw.endsWith(ext) ? raw : `${raw}${ext}`;
	}, [filename]);
	const exportPage = (format) => DOWNLOADERS[format](resolveName(format), rows, fields);
	const exportAll = async (format) => {
		setBusy(true);
		try {
			const all = await fetchAll({
				batchSize: maxAllRows,
				maxRows: maxAllRows
			});
			DOWNLOADERS[format](resolveName(format), all, fields);
		} finally {
			setBusy(false);
		}
	};
	if (formats.length === 1 && mode !== "both") {
		const f = formats[0];
		return /* @__PURE__ */ jsx(TriggerButton, {
			label,
			hideIcon,
			disabled: busy || fetching,
			loading: busy,
			onClick: () => mode === "page" ? exportPage(f) : void exportAll(f)
		});
	}
	const totalLabel = typeof totalCount === "number" && totalCount > maxAllRows ? `First ${maxAllRows.toLocaleString()} of ${totalCount.toLocaleString()}` : `All matching rows${typeof totalCount === "number" ? ` (${totalCount.toLocaleString()})` : ""}`;
	return /* @__PURE__ */ jsxs(DropdownMenu, { children: [/* @__PURE__ */ jsx(DropdownMenuTrigger, {
		asChild: true,
		children: /* @__PURE__ */ jsx(TriggerButton, {
			label,
			hideIcon,
			disabled: busy || fetching,
			loading: busy
		})
	}), /* @__PURE__ */ jsx(DropdownMenuContent, {
		align: "end",
		className: "min-w-52 p-0.5",
		children: formats.map((format, fi) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
			formats.length > 1 ? /* @__PURE__ */ jsx(DropdownMenuLabel, {
				className: "px-2 py-1 text-[10px] uppercase tracking-wider text-muted-foreground",
				children: FORMAT_LABEL[format]
			}) : null,
			(mode === "page" || mode === "both") && /* @__PURE__ */ jsxs(DropdownMenuItem, {
				className: "h-7 gap-1.5 px-2 py-0 text-xs",
				onClick: () => exportPage(format),
				children: [
					"Current page (",
					rows.length,
					")"
				]
			}),
			(mode === "all" || mode === "both") && /* @__PURE__ */ jsx(DropdownMenuItem, {
				className: "h-7 gap-1.5 px-2 py-0 text-xs",
				onClick: () => void exportAll(format),
				children: totalLabel
			}),
			fi < formats.length - 1 ? /* @__PURE__ */ jsx(DropdownMenuSeparator, { className: "my-0.5" }) : null
		] }, format))
	})] });
}
function TriggerButton({ label, hideIcon, loading, disabled, onClick }) {
	return /* @__PURE__ */ jsxs(Button, {
		variant: "outline",
		size: "sm",
		className: "h-7 gap-1.5 px-2 text-xs",
		disabled,
		onClick,
		children: [!hideIcon && (loading ? /* @__PURE__ */ jsx(Loader2, { className: "size-3 animate-spin" }) : /* @__PURE__ */ jsx(Download, { className: "size-3" })), label]
	});
}
//#endregion
export { DataGridExportButton };
