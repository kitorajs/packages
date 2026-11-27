"use client";
import { useEffect, useRef, useState } from "react";
import { elementScope, scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/react/shortcuts.ts
/** The palette / cheatsheet category every chat command is filed under. */
const CHAT_KEYBOARD_CATEGORY = "Chat";
/** Per-instance scope ids, so each mounted part has its own commands and scope. */
let nextInstance = 0;
/**
* Binds `shortcuts` while mounted and `enabled`. With `scopeRef` they fire only while focus is
* inside that element; without it they are page-wide (a thread panel's Escape). Handlers are
* always the latest ones; the binding is redone only when the set of keys changes.
*/
function useChatShortcuts(part, shortcuts, options = {}) {
	const keyboard = useKeyboardOrLocal();
	const [instance] = useState(() => `chat.${part}.${++nextInstance}`);
	const latest = useRef(shortcuts);
	latest.current = shortcuts;
	const signature = shortcuts.map((s) => `${s.id}=${s.key}:${s.inputs ?? ""}`).join("|");
	const { scopeRef, enabled = true } = options;
	useEffect(() => {
		if (!enabled || signature === "") return void 0;
		const host = scopeRef?.current ?? null;
		if (scopeRef && !host) return void 0;
		const when = host ? scopeWhen(instance) : void 0;
		const manifest = {};
		const rules = [];
		for (const s of latest.current) {
			const command = `${instance}.${s.id}`;
			manifest[command] = {
				title: s.title,
				category: CHAT_KEYBOARD_CATEGORY,
				run: () => latest.current.find((x) => x.id === s.id)?.run()
			};
			rules.push({
				key: s.key,
				command,
				...when === void 0 ? {} : { when },
				...s.inputs === void 0 ? {} : { inputs: s.inputs }
			});
		}
		const unscope = host ? elementScope(host, instance) : () => {};
		const unregister = keyboard.register(manifest, "chat");
		const keys = keyboard.keymap.add("default", rules, { source: "chat" });
		return () => {
			keys.dispose();
			unregister();
			unscope();
		};
	}, [
		keyboard,
		instance,
		signature,
		enabled,
		scopeRef
	]);
}
//#endregion
export { CHAT_KEYBOARD_CATEGORY, useChatShortcuts };
