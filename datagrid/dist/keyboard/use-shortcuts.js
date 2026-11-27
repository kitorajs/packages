"use client";
import { DATAGRID_CATEGORY, DATAGRID_COMMANDS, DATAGRID_TOOLBAR_KEYS } from "./commands.js";
import * as React from "react";
import { useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/keyboard/use-shortcuts.ts
/** Which handler runs which command, and its title in a cheatsheet or editor. */
const TOOLBAR = [
	{
		id: DATAGRID_COMMANDS.focusSearch,
		handler: "onSlash",
		title: "Focus search"
	},
	{
		id: DATAGRID_COMMANDS.openFilters,
		handler: "onF",
		title: "Open filter picker"
	},
	{
		id: DATAGRID_COMMANDS.openViews,
		handler: "onV",
		title: "Open views menu"
	},
	{
		id: DATAGRID_COMMANDS.openColumns,
		handler: "onC",
		title: "Toggle column visibility"
	},
	{
		id: DATAGRID_COMMANDS.openSort,
		handler: "onS",
		title: "Open sort dropdown"
	},
	{
		id: DATAGRID_COMMANDS.showShortcuts,
		handler: "onQuestion",
		title: "Show keyboard shortcuts"
	}
];
/**
* The grid's single-key toolbar shortcuts, as `@kitora/keyboard` commands:
*
*   /  → focus search       f → filter picker
*   v  → views menu         c → column visibility
*   s  → sort dropdown      ? → shortcuts help
*
* Only the handlers given are registered, so an omitted one leaves its key
* alone. Keys typed into a field never fire (the kit's `smart` input policy),
* nor do keys with Ctrl, ⌘ or Alt. Handlers are read through a ref, so a new
* function per render neither goes stale nor re-registers (K146). Inside a
* `KeyboardProvider` the commands join the host's keymap; without one the
* grid runs a private engine in the bubble phase, where the old `window`
* listener sat.
*/
function useShortcuts(handlers) {
	const keyboard = useKeyboardOrLocal();
	const handlersRef = React.useRef(handlers);
	handlersRef.current = handlers;
	const present = TOOLBAR.filter((entry) => handlers[entry.handler] !== void 0).map((entry) => entry.id).join(" ");
	React.useEffect(() => {
		if (present === "") return void 0;
		const ids = new Set(present.split(" "));
		const manifest = {};
		for (const entry of TOOLBAR) {
			if (!ids.has(entry.id)) continue;
			manifest[entry.id] = {
				title: entry.title,
				category: DATAGRID_CATEGORY,
				run: () => handlersRef.current[entry.handler]?.()
			};
		}
		const rules = DATAGRID_TOOLBAR_KEYS.filter((rule) => ids.has(rule.command));
		const unregister = keyboard.register(manifest, "datagrid");
		const keys = keyboard.keymap.add("default", rules, { source: "datagrid" });
		return () => {
			keys.dispose();
			unregister();
		};
	}, [keyboard, present]);
}
//#endregion
export { useShortcuts };
