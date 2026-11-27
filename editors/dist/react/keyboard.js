"use client";
import { EDITOR_CATEGORY } from "../core/commands.js";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { ariaKeyShortcuts, bindingText, commandKeys, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/react/keyboard.ts
/** The context key that is true while focus is inside any mounted editor; the editor commands' `when`. */
const EDITOR_FOCUS_KEY = "editorFocus";
/** The mounted editors per engine. Keyed weakly by the engine, so an unmounted page frees them. */
const targetsByEngine = /* @__PURE__ */ new WeakMap();
function targetsOf(keyboard) {
	let targets = targetsByEngine.get(keyboard);
	if (!targets) {
		targets = /* @__PURE__ */ new Set();
		targetsByEngine.set(keyboard, targets);
	}
	return targets;
}
/** The mounted editor that holds focus, if any. */
function focusedTarget(keyboard) {
	if (typeof document === "undefined") return null;
	const active = document.activeElement;
	if (!active) return null;
	for (const target of targetsOf(keyboard)) if (target.root()?.contains(active)) return target;
	return null;
}
/**
* Registers `manifest` on the keyboard engine (the host's, or a local one) while mounted, bound to
* its default keys, and routes each command to `run` when this editor holds focus. Returns the engine.
*/
function useEditorCommands(manifest, root, run) {
	const keyboard = useKeyboardOrLocal();
	const latest = useRef({
		root,
		run,
		manifest
	});
	latest.current = {
		root,
		run,
		manifest
	};
	const ids = Object.keys(manifest).join("\n");
	useEffect(() => {
		const target = {
			root: () => latest.current.root(),
			run: (id) => latest.current.run(id)
		};
		const targets = targetsOf(keyboard);
		targets.add(target);
		const entries = Object.entries(latest.current.manifest);
		const disposeContext = keyboard.context.provide({
			keys: [EDITOR_FOCUS_KEY],
			get: (key) => key === "editorFocus" ? focusedTarget(keyboard) !== null : void 0
		});
		const disposers = entries.map(([id, info]) => keyboard.commands.add(id, {
			title: info.title,
			category: EDITOR_CATEGORY,
			when: EDITOR_FOCUS_KEY,
			run: () => focusedTarget(keyboard)?.run(id)
		}));
		const handle = keyboard.keymap.add("default", entries.map(([id, info]) => ({
			key: info.key,
			command: id,
			inputs: "allow",
			when: EDITOR_FOCUS_KEY
		})), { source: "@kitora/editors" });
		return () => {
			targets.delete(target);
			handle.dispose();
			disposeContext();
			for (const dispose of disposers) dispose();
		};
	}, [keyboard, ids]);
	return keyboard;
}
const NO_KEY = {
	text: "",
	aria: void 0
};
/** The current key of command `id`, following user rebinds; empty when unbound and on the server. */
function useCommandKey(keyboard, id) {
	const cache = useRef(null);
	const read = () => {
		const [binding] = commandKeys(keyboard, id);
		if (binding === void 0) return NO_KEY;
		if (cache.current?.binding !== binding) cache.current = {
			binding,
			key: {
				text: bindingText(binding, keyboard.platform),
				aria: ariaKeyShortcuts([binding], keyboard.platform)
			}
		};
		return cache.current.key;
	};
	return useSyncExternalStore((notify) => keyboard.subscribe(notify), read, () => NO_KEY);
}
/** A fixed binding (`Mod+Z`) as display text for the engine's platform; `""` until hydrated. */
function usePlatformKeyText(keyboard, binding) {
	return useSyncExternalStore(noopSubscribe, () => bindingText(binding, keyboard.platform), () => "");
}
const noopSubscribe = () => () => {};
//#endregion
export { EDITOR_FOCUS_KEY, useCommandKey, useEditorCommands, usePlatformKeyText };
