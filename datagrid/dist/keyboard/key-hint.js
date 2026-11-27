"use client";
import * as React from "react";
import { cn } from "@kitora/ui/utils";
import { Kbd, commandKeys, useOptionalKeyboard } from "@kitora/keyboard";
import { jsx } from "react/jsx-runtime";
//#region src/keyboard/key-hint.tsx
function useKeymapRevision(keyboard) {
	const [revision, setRevision] = React.useState(() => ({ keyboard }));
	React.useEffect(() => {
		if (!keyboard) return void 0;
		return keyboard.subscribe((kind) => {
			if (kind === "keymap" || kind === "commands") setRevision({ keyboard });
		});
	}, [keyboard]);
	if (revision.keyboard !== keyboard) {
		const next = { keyboard };
		setRevision(next);
		return next;
	}
	return revision;
}
/**
* The keys a datagrid command is bound to now: from the host's
* `KeyboardProvider` when there is one (so a remap in the shortcuts editor
* shows here), else `fallback` (the grid's default key).
*/
function useDataGridCommandKeys(command, fallback) {
	const revision = useKeymapRevision(useOptionalKeyboard());
	return React.useMemo(() => {
		const { keyboard } = revision;
		if (!keyboard || !keyboard.commands.get(command)) return fallback;
		return commandKeys(keyboard, command);
	}, [
		revision,
		command,
		fallback
	]);
}
/**
* A toolbar key hint (`/`, `f`, `s`, `v`) drawn with the keyboard kit's key
* caps, following the user's remap when the host has a provider, and nothing
* when the user removed the binding.
*/
function DataGridKeyHint({ command, fallback, className }) {
	const fallbackKeys = React.useMemo(() => [fallback], [fallback]);
	const keyboard = useOptionalKeyboard();
	const [key] = useDataGridCommandKeys(command, fallbackKeys);
	if (key === void 0) return null;
	return /* @__PURE__ */ jsx(Kbd, {
		binding: key,
		...keyboard ? { platform: keyboard.platform } : {},
		className: cn("h-4 text-[10px]", className)
	});
}
//#endregion
export { DataGridKeyHint, useDataGridCommandKeys };
