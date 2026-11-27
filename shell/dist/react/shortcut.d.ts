import { ShellShortcut, ShortcutBinder } from "../core/shortcut.js";
import { Keyboard } from "@kitora/keyboard";
//#region src/react/shortcut.d.ts
/** Command id of the shell's search shortcut in the keyboard kit's registry. */
export declare const SHELL_SEARCH_COMMAND = "shell.search";
/** A `ShortcutBinder` over a keyboard-kit engine: the chord becomes the command `id`. */
export declare function keyboardShortcutBinder(keyboard: Keyboard, options?: {
  readonly id?: string;
  readonly category?: string;
}): ShortcutBinder;
/** Binds `shortcut` to `handler` while the component is mounted (null binds nothing), through `options.binder` or else the keyboard kit; `title` names it in a cheatsheet. */
export declare function useShortcut(shortcut: ShellShortcut | null, handler: () => void, options?: {
  readonly binder?: ShortcutBinder;
  readonly title?: string;
}): void;
//#endregion