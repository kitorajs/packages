"use client";
import { useEffect, useRef, useState } from "react";
import { elementScope, scopeWhen, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/react/use-shortcut.ts
/** The palette / cheatsheet category every ai-chat command is filed under. */
const AI_CHAT_KEYBOARD_CATEGORY = "AI chat";
/** Per-instance scope ids, so each mounted part has its own command and scope. */
let nextInstance = 0;
/**
* Binds `shortcut` while mounted and `enabled`, firing only while focus is inside `scopeRef`'s
* element. The handler is always the latest one; the binding is redone only when the key changes.
* The kit's default input policy applies, so a plain key such as F2 does not fire inside a text field.
*/
function useScopedShortcut(part, scopeRef, shortcut, enabled = true) {
	const keyboard = useKeyboardOrLocal();
	const [instance] = useState(() => `ai-chat.${part}.${++nextInstance}`);
	const latest = useRef(shortcut);
	latest.current = shortcut;
	const { key, id, title } = shortcut;
	useEffect(() => {
		const host = scopeRef.current;
		if (!enabled || !host) return void 0;
		const command = `${instance}.${id}`;
		const spec = {
			title,
			category: AI_CHAT_KEYBOARD_CATEGORY,
			run: () => latest.current.run()
		};
		const unscope = elementScope(host, instance);
		const unregister = keyboard.register({ [command]: spec }, "ai-chat");
		const keys = keyboard.keymap.add("default", [{
			key,
			command,
			when: scopeWhen(instance)
		}], { source: "ai-chat" });
		return () => {
			keys.dispose();
			unregister();
			unscope();
		};
	}, [
		keyboard,
		instance,
		key,
		id,
		title,
		enabled,
		scopeRef
	]);
}
//#endregion
export { AI_CHAT_KEYBOARD_CATEGORY, useScopedShortcut };
