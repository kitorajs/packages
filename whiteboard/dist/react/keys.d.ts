import { BoardCommand, Keymap } from "../core/keys.js";
import { KeyStroke, Platform } from "@kitora/keyboard";
//#region src/react/keys.d.ts
/** A keymap for any surface: each command lists the bindings that run it, in the keyboard kit's grammar. */
export type KeyBindings<C extends string> = Readonly<Partial<Record<C, readonly string[]>>>;
/** The parts of a key event the matcher reads; a DOM `KeyboardEvent` and React's synthetic event both fit. */
export interface KeyEventLike {
  readonly key: string;
  readonly code: string;
  readonly ctrlKey: boolean;
  readonly metaKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
}
/** The kit's stroke for a key event. `isComposing` is read when the event carries it (IME presses never match). */
export declare function strokeOf(event: KeyEventLike & {
  readonly isComposing?: boolean;
}): KeyStroke;
/** Does the press match `binding`? Only one-chord bindings apply to a single press; an unparsable binding never matches. */
export declare function matchesBinding(press: KeyStroke, binding: string, platform: Platform): boolean;
/** The first command (in the keymap's own order) with a binding the press matches, or null. */
export declare function commandFor<C extends string>(press: KeyStroke, keymap: KeyBindings<C>, platform?: Platform): C | null;
/** The first binding of a board command, raw ("Mod+Shift+Z"), for a key-cap renderer such as the keyboard kit's `Kbd`. */
export declare function shortcutBinding(command: BoardCommand, keymap: Keymap): string | undefined;
/** A binding as display text for this platform: "⌘⇧Z" on macOS, "Ctrl+Shift+Z" elsewhere. */
export declare function formatCombo(binding: string, platform?: Platform): string;
//#endregion