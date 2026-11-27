import { EditorCommandInfo } from "../core/commands.js";
import "../core/index.js";
import { Keyboard } from "@kitora/keyboard";
//#region src/react/keyboard.d.ts
/** The context key that is true while focus is inside any mounted editor; the editor commands' `when`. */
export declare const EDITOR_FOCUS_KEY = "editorFocus";
/**
 * Registers `manifest` on the keyboard engine (the host's, or a local one) while mounted, bound to
 * its default keys, and routes each command to `run` when this editor holds focus. Returns the engine.
 */
export declare function useEditorCommands(manifest: {
  readonly [id: string]: EditorCommandInfo;
}, root: () => HTMLElement | null, run: (id: string) => void): Keyboard;
/** A command's current key: display text (`⌘B` / `Ctrl+B`) and the `aria-keyshortcuts` value. */
export interface CommandKey {
  readonly text: string;
  readonly aria: string | undefined;
}
/** The current key of command `id`, following user rebinds; empty when unbound and on the server. */
export declare function useCommandKey(keyboard: Keyboard, id: string): CommandKey;
/** A fixed binding (`Mod+Z`) as display text for the engine's platform; `""` until hydrated. */
export declare function usePlatformKeyText(keyboard: Keyboard, binding: string): string;
//#endregion