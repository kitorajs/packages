"use client";
import { shortcutBinding } from "../core/shortcut.js";
import { useEffect, useMemo, useRef } from "react";
import { keyBinder, useKeyboardOrLocal } from "@kitora/keyboard";
//#region src/react/shortcut.ts
/** Command id of the shell's search shortcut in the keyboard kit's registry. */
const SHELL_SEARCH_COMMAND = "shell.search";
/** A `ShortcutBinder` over a keyboard-kit engine: the chord becomes the command `id`. */
function keyboardShortcutBinder(keyboard, options = {}) {
	const binder = keyBinder(keyboard, {
		id: options.id ?? "shell.search",
		category: options.category ?? "Shell"
	});
	return { bind: (shortcut, handler, info) => binder.bind(shortcutBinding(shortcut), handler, info) };
}
/** Binds `shortcut` to `handler` while the component is mounted (null binds nothing), through `options.binder` or else the keyboard kit; `title` names it in a cheatsheet. */
function useShortcut(shortcut, handler, options = {}) {
	const keyboard = useKeyboardOrLocal();
	const fallback = useMemo(() => keyboardShortcutBinder(keyboard), [keyboard]);
	const binder = options.binder ?? fallback;
	const title = options.title ?? "Search";
	const ref = useRef(handler);
	useEffect(() => {
		ref.current = handler;
	});
	const key = shortcut?.key ?? null;
	const mod = shortcut?.mod ?? false;
	const shift = shortcut?.shift ?? false;
	const alt = shortcut?.alt ?? false;
	useEffect(() => {
		if (key === null) return;
		return binder.bind({
			key,
			mod,
			shift,
			alt
		}, () => ref.current(), { title });
	}, [
		key,
		mod,
		shift,
		alt,
		binder,
		title
	]);
}
//#endregion
export { SHELL_SEARCH_COMMAND, keyboardShortcutBinder, useShortcut };
