import { KeymapLayer } from "./vocabulary.js";
import { Keyboard } from "./keyboard.js";
//#region src/core/map.d.ts
/** One binding of one command (or a command with no binding: `key` null). */
export interface KeyboardMapEntry {
  readonly command: string;
  readonly title: string;
  readonly category: string;
  /** The key text as written for the engine's platform (`Mod+K`, `g i`), `null` when unbound. */
  readonly key: string | null;
  /** The `when` clause text; a function clause reads `(function)`. */
  readonly when: string | null;
  readonly source: KeymapLayer | null;
  /** The plugin that contributed the binding. */
  readonly plugin: string | null;
}
/** How a `when` written as a function reads in the map (it cannot be serialised). */
export declare const MAP_FUNCTION_WHEN = "(function)";
/** The category of commands that declare none. */
export declare const MAP_NO_CATEGORY = "Other";
/** Every command with each of its effective bindings, sorted by category, then title, then key (K147). */
export declare function keyboardMap(keyboard: Keyboard, options?: {
  readonly includeUnbound?: boolean;
}): KeyboardMapEntry[];
/** The map as pretty JSON with the platform it was resolved for. */
export declare function keyboardMapJson(keyboard: Keyboard, options?: {
  readonly includeUnbound?: boolean;
}): string;
/** The map as markdown: one `##` section per category, a table of command, keys, when and source (K147). */
export declare function keyboardMapMarkdown(keyboard: Keyboard, options?: {
  readonly title?: string;
  readonly includeUnbound?: boolean;
}): string;
//#endregion