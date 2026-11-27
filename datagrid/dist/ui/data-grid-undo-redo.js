"use client";
import { useDataGridHistory } from "../state/use-history.js";
import { DataGridKeyHint } from "../keyboard/key-hint.js";
import { DATAGRID_COMMANDS } from "../keyboard/commands.js";
import { cn } from "@kitora/ui/utils";
import { jsx, jsxs } from "react/jsx-runtime";
import { Redo2, Undo2 } from "lucide-react";
import { IconButton } from "@kitora/ui/icon-button";
//#region src/ui/data-grid-undo-redo.tsx
/**
* `<DataGridUndoRedo>` — the toolbar's undo and redo buttons for the grid's edit history: two ui
* `IconButton`s named "Undo" / "Redo" with the entry's label ("Undo Edit Status") and the key in their
* tooltips, disabled when there is nothing to undo or redo. Renders nothing when the provider has no history
* (`history={false}`, or an adapter without `updateRow`). Reads `useDataGridHistory()`.
*/
/** Undo and redo buttons for the grid's edit history; renders nothing when the grid has no history. */
function DataGridUndoRedo({ className, labels }) {
	const { enabled, entries, index, canUndo, canRedo, undo, redo } = useDataGridHistory();
	if (!enabled) return null;
	const undoLabel = labels?.undo ?? "Undo";
	const redoLabel = labels?.redo ?? "Redo";
	const next = entries[index];
	const last = entries[index - 1];
	const tip = (text, command, fallback) => /* @__PURE__ */ jsxs("span", {
		className: "inline-flex items-center gap-2",
		children: [text, /* @__PURE__ */ jsx(DataGridKeyHint, {
			command,
			fallback
		})]
	});
	return /* @__PURE__ */ jsxs("div", {
		role: "group",
		"aria-label": "Edit history",
		className: cn("inline-flex items-center gap-0.5", className),
		children: [/* @__PURE__ */ jsx(IconButton, {
			label: undoLabel,
			disabled: !canUndo,
			onClick: undo,
			tooltip: tip(last ? `${undoLabel} ${last.label}` : undoLabel, DATAGRID_COMMANDS.undo, "Mod+Z"),
			children: /* @__PURE__ */ jsx(Undo2, { "aria-hidden": true })
		}), /* @__PURE__ */ jsx(IconButton, {
			label: redoLabel,
			disabled: !canRedo,
			onClick: redo,
			tooltip: tip(next ? `${redoLabel} ${next.label}` : redoLabel, DATAGRID_COMMANDS.redo, "Mod+Shift+Z"),
			children: /* @__PURE__ */ jsx(Redo2, { "aria-hidden": true })
		})]
	});
}
//#endregion
export { DataGridUndoRedo };
