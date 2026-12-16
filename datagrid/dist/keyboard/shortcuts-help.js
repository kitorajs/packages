"use client";
import { useDataGridUI } from "../ui-provider.js";
import { useDataGridCommandKeys } from "./key-hint.js";
import { DATAGRID_COMMANDS } from "./commands.js";
import * as React from "react";
import { Kbd, useOptionalKeyboard } from "@kitora/keyboard";
import { jsx, jsxs } from "react/jsx-runtime";
import { EnsureOverlayUi, Modal } from "@kitora/overlay";
//#region src/keyboard/shortcuts-help.tsx
/** The grid's built-in shortcut sections: navigation, cells, toolbar, lists and the boolean filter. */
const defaultShortcuts = [
	{
		title: "Navigation",
		rows: [
			{
				keys: ["/"],
				label: "Focus search",
				command: DATAGRID_COMMANDS.focusSearch
			},
			{
				keys: ["?"],
				label: "Show this help",
				command: DATAGRID_COMMANDS.showShortcuts
			},
			{
				keys: ["Escape"],
				label: "Close popovers / dialogs"
			},
			{
				keys: ["o"],
				label: "Open the focused card or row (cards, kanban, virtual)"
			}
		]
	},
	{
		title: "Cells",
		rows: [{
			keys: ["Enter", "F2"],
			label: "Edit the focused editable cell (or double-click it)",
			command: DATAGRID_COMMANDS.editCell
		}, {
			keys: ["Escape"],
			label: "Cancel the edit"
		}]
	},
	{
		title: "Toolbar",
		rows: [
			{
				keys: ["f"],
				label: "Open filter picker",
				command: DATAGRID_COMMANDS.openFilters
			},
			{
				keys: ["s"],
				label: "Open sort dropdown",
				command: DATAGRID_COMMANDS.openSort
			},
			{
				keys: ["v"],
				label: "Open views menu",
				command: DATAGRID_COMMANDS.openViews
			},
			{
				keys: ["c"],
				label: "Toggle column visibility",
				command: DATAGRID_COMMANDS.openColumns
			}
		]
	},
	{
		title: "Lists / dropdowns",
		rows: [
			{
				keys: ["ArrowUp", "ArrowDown"],
				label: "Move highlight"
			},
			{
				keys: ["Home", "End"],
				label: "Jump to ends"
			},
			{
				keys: ["Enter"],
				label: "Select highlighted item"
			},
			{
				keys: ["Space"],
				label: "Toggle in multi-select"
			}
		]
	},
	{
		title: "Boolean filter",
		rows: [{
			keys: ["t", "y"],
			label: "True"
		}, {
			keys: ["n", "f"],
			label: "False"
		}]
	}
];
/**
* Shortcuts help dialog (the overlay kit's `Modal`) wired to
* `useDataGridUI().shortcutsHelpOpen`. Triggered by `?` via `useShortcuts({ onQuestion })`.
* Rows that name a `command` read their keys from the host's keyboard kit
* provider (the kit's cheatsheet, K107, lists the same commands); the
* widget-local rows (lists, the boolean filter) are static text.
*/
function DataGridShortcutsHelp({ sections = defaultShortcuts, title = "Keyboard shortcuts", description = "Speed-up shortcuts available across the grid." }) {
	const { shortcutsHelpOpen, setShortcutsHelpOpen } = useDataGridUI();
	return /* @__PURE__ */ jsx(EnsureOverlayUi, { children: /* @__PURE__ */ jsx(Modal, {
		open: shortcutsHelpOpen,
		onOpenChange: (next) => setShortcutsHelpOpen(next),
		title,
		description,
		size: "md",
		children: /* @__PURE__ */ jsx("div", {
			className: "grid grid-cols-1 gap-4 sm:grid-cols-2",
			children: sections.map((section) => /* @__PURE__ */ jsxs("section", { children: [/* @__PURE__ */ jsx("h3", {
				className: "mb-2 font-mono text-[10px] font-semibold uppercase tracking-wider text-muted-foreground",
				children: section.title
			}), /* @__PURE__ */ jsx("ul", {
				className: "space-y-1.5",
				children: section.rows.map((row, i) => /* @__PURE__ */ jsxs("li", {
					className: "flex items-center justify-between gap-3 text-[12.5px]",
					children: [/* @__PURE__ */ jsx("span", {
						className: "text-foreground/80",
						children: row.label
					}), row.command ? /* @__PURE__ */ jsx(CommandKeys, {
						command: row.command,
						fallback: row.keys
					}) : /* @__PURE__ */ jsx(StaticKeys, { keys: row.keys })]
				}, i))
			})] }, section.title))
		})
	}) });
}
function KeyList({ keys, render }) {
	return /* @__PURE__ */ jsx("span", {
		className: "flex items-center gap-1",
		children: keys.map((k, j) => /* @__PURE__ */ jsxs(React.Fragment, { children: [j > 0 ? /* @__PURE__ */ jsx("span", {
			className: "text-[10px] text-muted-foreground",
			children: "/"
		}) : null, render(k)] }, k))
	});
}
/** A widget-local row's fixed keys (`ArrowUp`, `Home`, `t`), drawn with the same keyboard-kit caps as the command rows. */
function StaticKeys({ keys }) {
	const keyboard = useOptionalKeyboard();
	return /* @__PURE__ */ jsx(KeyList, {
		keys,
		render: (k) => /* @__PURE__ */ jsx(Kbd, {
			binding: k,
			...keyboard ? { platform: keyboard.platform } : {}
		})
	});
}
/** A command row's live keys (the user's remap included), as platform key caps. */
function CommandKeys({ command, fallback }) {
	const keyboard = useOptionalKeyboard();
	const keys = useDataGridCommandKeys(command, fallback);
	if (keys.length === 0) return /* @__PURE__ */ jsx("span", {
		className: "text-[11px] text-muted-foreground",
		children: "unbound"
	});
	return /* @__PURE__ */ jsx(KeyList, {
		keys,
		render: (k) => /* @__PURE__ */ jsx(Kbd, {
			binding: k,
			...keyboard ? { platform: keyboard.platform } : {}
		})
	});
}
//#endregion
export { DataGridShortcutsHelp, defaultShortcuts };
