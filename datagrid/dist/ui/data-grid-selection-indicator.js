"use client";
import { useDataGridUI } from "../ui-provider.js";
import { DataGridHint } from "./hint.js";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { X } from "lucide-react";
//#region src/ui/data-grid-selection-indicator.tsx
/**
* <DataGridSelectionIndicator> — inline chip showing "N selected"
* + a × Clear button.
*
* Layout-agnostic. Reads selection state from `useDataGridUI()`, so
* the chip works in table / cards / kanban / media-grid / any
* custom layout. Mount it in the toolbar, page header, sticky
* footer — wherever you want a visible reset affordance.
*
* Hidden by default when `selectedIds.length === 0`; pass
* `alwaysShow` to keep a stable empty-state slot.
*/
/** An "N selected" chip with a Clear button, for any layout's toolbar or footer; hidden while nothing is selected. */
function DataGridSelectionIndicator({ alwaysShow, className }) {
	const { selectedIds, setSelectedIds } = useDataGridUI();
	const count = selectedIds.length;
	if (count === 0 && !alwaysShow) return null;
	return /* @__PURE__ */ jsxs("div", {
		className: cn("inline-flex items-center gap-2 rounded-full border border-border bg-card px-2 py-0.5 text-[11px] font-medium", className),
		children: [/* @__PURE__ */ jsxs("span", { children: [count, " selected"] }), /* @__PURE__ */ jsx(DataGridHint, {
			label: "Clear selection (Esc)",
			children: /* @__PURE__ */ jsx("button", {
				type: "button",
				onClick: () => setSelectedIds([]),
				className: "grid size-5 place-items-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground",
				"aria-label": "Clear selection",
				"aria-keyshortcuts": "Escape",
				children: /* @__PURE__ */ jsx(X, { size: 11 })
			})
		})]
	});
}
//#endregion
export { DataGridSelectionIndicator };
