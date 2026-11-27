"use client";
import { useDataGrid } from "../provider.js";
import { DATAGRID_CATEGORY, DATAGRID_COMMANDS, DATAGRID_HISTORY_KEYS } from "./commands.js";
import * as React from "react";
import { elementScope, scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/keyboard/use-history-shortcuts.ts
/**
* `useDataGridHistoryShortcuts` — Mod+Z undoes the grid's last edit, Mod+Shift+Z and Ctrl+Y redo, as
* `@kitora/keyboard` commands (`datagrid.undo`, `datagrid.redo`, category `Data grid`), so a
* `KeyboardProvider` lists and remaps them.
*
* They fire only while focus is inside the grid (`hostRef` is marked as a scope) and only while there is
* something to undo or redo (context keys the hook keeps in step with the history), so an empty history never
* swallows the key. `inputs: "ignore"`: inside a text field (an open cell editor, the search box) the field
* keeps its own undo. As with the cell keys, a run is routed to the grid whose scope holds, never to whichever
* grid registered the shared command id last.
*/
/** Grid scope → its undo / redo. */
const grids = /* @__PURE__ */ new Map();
const route = (steer, ctx) => {
	for (const [scope, run] of grids) if (ctx.context.get(scopeWhen(scope)) === true) {
		run(steer);
		return;
	}
};
let nextScope = 0;
const canKey = (scope, steer) => `${scope}.${steer === "undo" ? "canUndo" : "canRedo"}`;
/** Registers Mod+Z undo and Mod+Shift+Z / Ctrl+Y redo of the grid's edits as keyboard kit commands that fire only while focus is inside the grid. */
function useDataGridHistoryShortcuts({ host, enabled = true }) {
	const { history } = useDataGrid();
	const keyboard = useKeyboardOrLocal();
	const [scope] = React.useState(() => `datagrid-history-${++nextScope}`);
	const on = enabled && history !== null;
	React.useEffect(() => {
		if (!on || !host || !history) return void 0;
		grids.set(scope, (steer) => steer === "undo" ? history.undo() : history.redo());
		const manifest = {
			[DATAGRID_COMMANDS.undo]: {
				title: "Undo the last edit",
				category: DATAGRID_CATEGORY,
				run: (_a, ctx) => route("undo", ctx)
			},
			[DATAGRID_COMMANDS.redo]: {
				title: "Redo the edit",
				category: DATAGRID_CATEGORY,
				run: (_a, ctx) => route("redo", ctx)
			}
		};
		const rules = DATAGRID_HISTORY_KEYS.map(({ key, command }) => {
			const steer = command === DATAGRID_COMMANDS.undo ? "undo" : "redo";
			return {
				key,
				command,
				when: `${scopeWhen(scope)} && ${canKey(scope, steer)}`,
				inputs: "ignore",
				repeat: "allow"
			};
		});
		const unscope = elementScope(host, scope);
		const unregister = keyboard.register(manifest, "datagrid");
		const keys = keyboard.keymap.add("default", rules, { source: "datagrid" });
		let disposers = [];
		const sync = () => {
			for (const dispose of disposers) dispose();
			const { canUndo, canRedo } = history.getSnapshot();
			disposers = [...canUndo ? [keyboard.context.set(canKey(scope, "undo"), true)] : [], ...canRedo ? [keyboard.context.set(canKey(scope, "redo"), true)] : []];
		};
		sync();
		const unsubscribe = history.subscribe(sync);
		return () => {
			unsubscribe();
			for (const dispose of disposers) dispose();
			keys.dispose();
			unregister();
			unscope();
			grids.delete(scope);
		};
	}, [
		keyboard,
		on,
		history,
		host,
		scope
	]);
}
//#endregion
export { useDataGridHistoryShortcuts };
