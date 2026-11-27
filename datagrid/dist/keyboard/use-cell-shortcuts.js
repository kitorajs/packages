"use client";
import { DATAGRID_CATEGORY, DATAGRID_CELL_KEYS, cellScopeOf, rangeKeyOf } from "./commands.js";
import * as React from "react";
import { scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/keyboard/use-cell-shortcuts.ts
/**
* `useDataGridCellShortcuts` — the cell-range keys of a grid with `cellSelection` on, as
* `@kitora/keyboard` commands (`DATAGRID_CELL_KEYS`), so a host's `KeyboardProvider` lists and remaps
* them and the WCAG 2.1.4 switch covers them.
*
* Scoping: every rule carries `when: scope.<grid>-cell`, a scope token the grid renders on each focusable
* data cell, so the keys fire only while one of this grid's data cells has focus; the Escape rule also needs
* the context key `<grid>.hasRange`, which the hook sets while a range exists, so the first Escape clears the
* range and the second falls through to the grid's row-selection Escape. `inputs: "ignore"` leaves an open
* cell editor, a search box or any field inside the grid its own keys. Mod+A and Escape carry a weight of 1
* so, with a cell focused, they win over the grid's row-level Mod+A and Escape.
*
* Routing: command ids are shared by every grid on the page, and a registry runs the top registration of an
* id, so a run is routed to the grid whose cell scope is active in the run's context, never to whichever grid
* registered last. Without a provider each grid runs its own engine, and the same routing holds.
*/
/** Grid scope → its action handler; a run goes to the grid whose cell (or range) scope holds. */
const grids = /* @__PURE__ */ new Map();
function route(action, ctx) {
	for (const [scope, handle] of grids) if (ctx.context.get(scopeWhen(cellScopeOf(scope))) === true) {
		handle(action);
		return;
	}
}
/**
* Registers the cell-range keys (arrows, Shift+arrows, Mod+A, Escape …) of a grid with `cellSelection` as keyboard kit commands that fire only while one of its cells has focus.
*/
function useDataGridCellShortcuts({ enabled, scope, onAction, hasRange }) {
	const keyboard = useKeyboardOrLocal();
	const latest = React.useRef(onAction);
	latest.current = onAction;
	React.useEffect(() => {
		if (!enabled) return void 0;
		grids.set(scope, (action) => latest.current(action));
		const manifest = {};
		const rules = [];
		for (const binding of DATAGRID_CELL_KEYS) {
			const action = binding.action;
			manifest[binding.command] ??= {
				title: binding.title,
				category: DATAGRID_CATEGORY,
				run: (_args, ctx) => route(action, ctx)
			};
			const clear = action.type === "clear";
			rules.push({
				key: binding.key,
				command: binding.command,
				when: clear ? `${scopeWhen(cellScopeOf(scope))} && ${rangeKeyOf(scope)}` : scopeWhen(cellScopeOf(scope)),
				inputs: "ignore",
				...action.type === "move" ? { repeat: "allow" } : {},
				...action.type === "selectAll" || clear ? { weight: 1 } : {}
			});
		}
		const unregister = keyboard.register(manifest, "datagrid");
		const keys = keyboard.keymap.add("default", rules, { source: "datagrid" });
		return () => {
			keys.dispose();
			unregister();
			grids.delete(scope);
		};
	}, [
		keyboard,
		enabled,
		scope
	]);
	React.useEffect(() => {
		if (!enabled || !hasRange) return void 0;
		return keyboard.context.set(rangeKeyOf(scope), true);
	}, [
		keyboard,
		enabled,
		scope,
		hasRange
	]);
}
//#endregion
export { useDataGridCellShortcuts };
