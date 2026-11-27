"use client";
import { DATAGRID_CATEGORY, DATAGRID_COMMANDS, DATAGRID_SCOPE_PREFIX } from "./commands.js";
import * as React from "react";
import { elementScope, scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/keyboard/use-selection-shortcuts.ts
/**
* `useDataGridSelectionShortcuts` — layout-agnostic selection keys, as
* `@kitora/keyboard` commands:
*
*   - Escape       → clear selection     (`datagrid.clearSelection`)
*   - ⌘A / Ctrl-A  → select every visible row id (`datagrid.selectAll`)
*
* Both fire only while focus is inside `hostRef`: the host element is marked
* as a scope (`data-kb-scope`, K27/K131) and the rules carry its `when`. Mod+A
* in a text field inside the grid selects the field's text (`inputs:
* "ignore"`); Escape still clears from a field, as before. Pass `enabled:
* false` to disable, or omit one of the callbacks to skip that shortcut.
*/
/** A per-grid scope name, so two grids on one page each answer only while focused. */
let nextScope = 0;
/** Registers Mod+A (select all) and Escape (clear selection) as keyboard kit commands that fire only while focus is inside the host. */
function useDataGridSelectionShortcuts({ enabled = true, hostRef, onSelectAll, onClear }) {
	const keyboard = useKeyboardOrLocal();
	const [scope] = React.useState(() => `${DATAGRID_SCOPE_PREFIX}${++nextScope}`);
	const latest = React.useRef({
		onSelectAll,
		onClear
	});
	latest.current = {
		onSelectAll,
		onClear
	};
	const wantSelectAll = onSelectAll !== void 0;
	const wantClear = onClear !== void 0;
	React.useEffect(() => {
		const host = hostRef.current;
		if (!enabled || !host || !wantSelectAll && !wantClear) return void 0;
		const when = scopeWhen(scope);
		const manifest = {};
		const rules = [];
		if (wantSelectAll) {
			manifest[DATAGRID_COMMANDS.selectAll] = {
				title: "Select all rows",
				category: DATAGRID_CATEGORY,
				run: () => latest.current.onSelectAll?.()
			};
			rules.push({
				key: "Mod+A",
				command: DATAGRID_COMMANDS.selectAll,
				when,
				inputs: "ignore"
			});
		}
		if (wantClear) {
			manifest[DATAGRID_COMMANDS.clearSelection] = {
				title: "Clear selection",
				category: DATAGRID_CATEGORY,
				run: () => latest.current.onClear?.()
			};
			rules.push({
				key: "Escape",
				command: DATAGRID_COMMANDS.clearSelection,
				when
			});
		}
		const unscope = elementScope(host, scope);
		const unregister = keyboard.register(manifest, "datagrid");
		const keys = keyboard.keymap.add("default", rules, { source: "datagrid" });
		return () => {
			keys.dispose();
			unregister();
			unscope();
		};
	}, [
		keyboard,
		enabled,
		hostRef,
		scope,
		wantSelectAll,
		wantClear
	]);
}
//#endregion
export { useDataGridSelectionShortcuts };
