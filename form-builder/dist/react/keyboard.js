"use client";
import { BUILDER_COMMANDS, BUILDER_COMMAND_CATEGORY, BUILDER_COMMAND_IDS, COMMAND_SCOPES, commandAction } from "../core/commands.js";
import { useBuilder } from "./context.js";
import { useEffect, useRef } from "react";
import { useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/react/keyboard.ts
/** The context key each scope's rules require. */
const SCOPE_CONTEXT_KEYS = {
	builder: "formBuilder.focus",
	selection: "formBuilder.selection",
	canvas: "formBuilder.canvas"
};
/** The mounted builders per engine, keyed weakly so an unmounted page frees them. */
const targetsByEngine = /* @__PURE__ */ new WeakMap();
function targetsOf(keyboard) {
	let targets = targetsByEngine.get(keyboard);
	if (!targets) {
		targets = /* @__PURE__ */ new Set();
		targetsByEngine.set(keyboard, targets);
	}
	return targets;
}
function activeElement() {
	return typeof document === "undefined" ? null : document.activeElement;
}
/** The mounted builder that holds focus, if any. */
function focusedTarget(keyboard) {
	const active = activeElement();
	if (!active) return null;
	for (const target of targetsOf(keyboard)) if (target.root()?.contains(active)) return target;
	return null;
}
/** Is `scope` true for the focused builder? */
function scopeHolds(keyboard, scope) {
	const target = focusedTarget(keyboard);
	if (!target) return false;
	const state = target.state();
	switch (scope) {
		case "builder": return true;
		case "selection": return state.mode === "edit" && state.selectedId !== null;
		case "canvas": return state.mode === "edit" && activeElement()?.closest("[data-fb=canvas]") != null;
	}
}
/**
* Registers the builder's commands on the keyboard engine (the host's, or a
* local one) while mounted and routes each to the builder in context when focus
* is inside `root`. Returns the engine.
*/
function useBuilderShortcuts(root) {
	const keyboard = useKeyboardOrLocal();
	const { state, dispatch } = useBuilder();
	const latest = useRef({
		root,
		state,
		dispatch
	});
	latest.current = {
		root,
		state,
		dispatch
	};
	useEffect(() => {
		const target = {
			root: () => latest.current.root(),
			state: () => latest.current.state,
			dispatch: (a) => latest.current.dispatch(a)
		};
		const targets = targetsOf(keyboard);
		targets.add(target);
		const disposeContext = keyboard.context.provide({
			keys: COMMAND_SCOPES.map((s) => SCOPE_CONTEXT_KEYS[s]),
			get: (key) => {
				const scope = COMMAND_SCOPES.find((s) => SCOPE_CONTEXT_KEYS[s] === key);
				return scope === void 0 ? void 0 : scopeHolds(keyboard, scope);
			}
		});
		const entries = BUILDER_COMMAND_IDS.map((id) => [id, BUILDER_COMMANDS[id]]);
		const disposers = entries.map(([id, info]) => keyboard.commands.add(id, {
			title: info.title,
			category: BUILDER_COMMAND_CATEGORY,
			when: SCOPE_CONTEXT_KEYS[info.scope],
			run: () => {
				const focused = focusedTarget(keyboard);
				if (!focused) return;
				const action = commandAction(id, focused.state());
				if (action) focused.dispatch(action);
			}
		}));
		const handle = keyboard.keymap.add("default", entries.flatMap(([id, info]) => info.keys.map((key) => ({
			key,
			command: id,
			inputs: "ignore",
			when: SCOPE_CONTEXT_KEYS[info.scope]
		}))), { source: "@kitora/form-builder" });
		return () => {
			targets.delete(target);
			handle.dispose();
			disposeContext();
			for (const dispose of disposers) dispose();
		};
	}, [keyboard]);
	return keyboard;
}
//#endregion
export { SCOPE_CONTEXT_KEYS, useBuilderShortcuts };
