"use client";
import * as React from "react";
import { allGroups } from "@kitora/dock";
import { parseBinding, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/use-keyboard.ts
/**
* Tabster keyboard map on `@kitora/keyboard` (it replaced
* react-hotkeys-hook). Every key is a command
* (`tabster.closeTab`, …) whose run goes through the imperative API ref, so
* callers can swap internals; inside a host `KeyboardProvider` the commands
* join the host's keymap (editor, cheatsheet, palette, conflicts), and
* without one Tabster runs a private engine.
*
* `closeAll` is a real chord now: `Mod+K W` (press Mod+K, release, then W),
* VS Code's "close all editors". The old `ctrl+k+w` was react-hotkeys-hook's
* "three keys held together", which nobody presses.
*
* Keys in a `TabsterKeyboardMap` may use the kit's grammar (`Mod+K W`,
* `Ctrl+PageDown`) or the old react-hotkeys-hook spelling (`ctrl+pagedown`,
* `ctrl+k+w`): `toBinding` reads both, turning extra keys after the first into
* a sequence. None of the keys fires while typing in a field, as before.
*/
const DEFAULTS = {
	closeTab: ["Ctrl+W", "Meta+W"],
	cycleTabs: "Ctrl+Tab",
	cycleTabsBack: "Ctrl+Shift+Tab",
	nextTab: "Ctrl+PageDown",
	prevTab: "Ctrl+PageUp",
	toggleSidebar: "Ctrl+B",
	splitRight: "Ctrl+\\",
	popoutActive: "Ctrl+Shift+O",
	closeAll: "Mod+K W"
};
/** Command ids, namespaced `tabster.` (K125). */
const TABSTER_COMMANDS = {
	closeTab: "tabster.closeTab",
	cycleTabs: "tabster.cycleTabs",
	cycleTabsBack: "tabster.cycleTabsBack",
	nextTab: "tabster.nextTab",
	prevTab: "tabster.prevTab",
	popoutActive: "tabster.popoutActive",
	closeAll: "tabster.closeAll"
};
const TITLES = {
	closeTab: "Close tab",
	cycleTabs: "Next tab (cycle)",
	cycleTabsBack: "Previous tab (cycle)",
	nextTab: "Next tab",
	prevTab: "Previous tab",
	popoutActive: "Pop out tab",
	closeAll: "Close all tabs"
};
const BOUND_ACTIONS = [
	"closeTab",
	"cycleTabs",
	"cycleTabsBack",
	"nextTab",
	"prevTab",
	"popoutActive",
	"closeAll"
];
const MODIFIER_TOKENS = /* @__PURE__ */ new Set([
	"ctrl",
	"control",
	"meta",
	"cmd",
	"command",
	"alt",
	"option",
	"shift",
	"mod"
]);
/**
* A key text in the kit's grammar. Text that already parses is kept; the old
* react-hotkeys-hook spelling with several non-modifier keys (`ctrl+k+w`)
* becomes a sequence: the modifiers and the first key are the first chord,
* each further key a chord of its own (`ctrl+k w`).
*/
function toBinding(text) {
	try {
		parseBinding(text);
		return text;
	} catch {
		const parts = text.split("+").map((part) => part.trim()).filter((part) => part.length > 0);
		const modifiers = parts.filter((part) => MODIFIER_TOKENS.has(part.toLowerCase()));
		const [first, ...rest] = parts.filter((part) => !MODIFIER_TOKENS.has(part.toLowerCase()));
		if (first === void 0) return text;
		return [[...modifiers, first].join("+"), ...rest].join(" ");
	}
}
function asArray(v) {
	return Array.isArray(v) ? v : [v];
}
function useTabsterKeyboard(apiRef, override) {
	const keyboard = useKeyboardOrLocal();
	const enabled = override !== false;
	const overrideMap = enabled && override ? override : {};
	const map = {
		...DEFAULTS,
		...overrideMap
	};
	const rulesKey = JSON.stringify(BOUND_ACTIONS.map((action) => asArray(map[action]).map(toBinding)));
	React.useEffect(() => {
		if (!enabled) return void 0;
		const keysByAction = JSON.parse(rulesKey);
		const run = {
			closeTab: () => apiRef.current?.closeActive(),
			cycleTabs: () => cyclePanel(apiRef, 1),
			cycleTabsBack: () => cyclePanel(apiRef, -1),
			nextTab: () => cyclePanel(apiRef, 1),
			prevTab: () => cyclePanel(apiRef, -1),
			popoutActive: () => {
				const active = apiRef.current?.activePanel();
				if (active) apiRef.current?.popoutPanel(active);
			},
			closeAll: () => apiRef.current?.closeAll()
		};
		const manifest = {};
		const rules = [];
		BOUND_ACTIONS.forEach((action, index) => {
			manifest[TABSTER_COMMANDS[action]] = {
				title: TITLES[action],
				category: "Tabs",
				run: run[action]
			};
			const keys = Array.isArray(keysByAction) ? keysByAction[index] : void 0;
			if (!Array.isArray(keys)) return;
			for (const key of keys) if (typeof key === "string") rules.push({
				key,
				command: TABSTER_COMMANDS[action],
				inputs: "ignore"
			});
		});
		const unregister = keyboard.register(manifest, "tabster");
		const handle = keyboard.keymap.add("default", rules, { source: "tabster" });
		return () => {
			handle.dispose();
			unregister();
		};
	}, [
		keyboard,
		enabled,
		rulesKey,
		apiRef
	]);
}
/** Focuses the next (or previous) tab in reading order: every group's tabs, main area first, then floats. */
function cyclePanel(apiRef, direction) {
	const api = apiRef.current;
	const dock = api?.raw();
	if (!api || !dock) return;
	const panels = allGroups(dock.getLayout()).flatMap((g) => g.panels);
	if (panels.length === 0) return;
	const active = api.activePanel();
	const next = panels[((active ? panels.indexOf(active) : -1) + direction + panels.length) % panels.length];
	if (next) api.focusPanel(next);
}
//#endregion
export { TABSTER_COMMANDS, toBinding, useTabsterKeyboard };
