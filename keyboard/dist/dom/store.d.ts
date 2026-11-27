import { ImportReport, KeybindingRule } from "../core/keymap.js";
import { Keyboard } from "../core/keyboard.js";
//#region src/dom/store.d.ts
/** Where user keybindings live. Either side may be async. `load` returns `null` when nothing was saved. */
export interface KeymapStore {
  load(): unknown | Promise<unknown>;
  save(rules: readonly KeybindingRule[]): void | Promise<void>;
}
/** A store in memory (the default; tests, and hosts that persist elsewhere). */
export declare function memoryKeymapStore(initial?: readonly KeybindingRule[] | null): KeymapStore & {
  readonly saved: () => readonly KeybindingRule[] | null;
};
/** The part of `Storage` the adapter uses. */
export type KeyValueStorage = Pick<Storage, "getItem" | "setItem">;
/**
 * A store in `localStorage` under `key` (opt-in). Unreadable JSON loads as
 * `null`; a storage that throws (private mode, quota) is reported through the
 * caller's `onError` in `persistUserKeymap`.
 */
export declare function localStorageKeymapStore(key: string, storage?: KeyValueStorage | undefined): KeymapStore;
/** Options for `persistUserKeymap` and `persistCharacterKeys`. */
export interface PersistOptions {
  /** Called when a load or save failed, with the error. Default: logs it with `console.warn`. */
  readonly onError?: (error: unknown) => void;
}
/** A running persistence link. */
export interface Persistence {
  /** What loading imported (an empty report when the store was empty). */
  readonly loaded: ImportReport;
  /** Stops saving. */
  dispose(): void;
}
/**
 * Loads `store` into the keyboard's user layer, then saves the user layer
 * whenever the keymap changes (K39). A save is skipped when the layer's JSON
 * did not change, so default and plugin rule changes write nothing.
 */
export declare function persistUserKeymap(keyboard: Keyboard, store: KeymapStore, options?: PersistOptions): Promise<Persistence>;
/** The value `persistCharacterKeys` stores when single-character shortcuts are off; anything else (or nothing) means on. */
export declare const CHARACTER_KEYS_OFF = "off";
/**
 * Keeps the WCAG 2.1.4 switch (K129) in `storage` under `key`: reads it once
 * (an "off" turns the keys off), then writes every change. A user who turned
 * single-character shortcuts off once must not find them back on the next
 * visit. Opt-in like the keymap store. A storage that throws is
 * reported through `onError` and the switch keeps working in memory.
 */
export declare function persistCharacterKeys(keyboard: Keyboard, key: string, storage?: (KeyValueStorage & Partial<Pick<Storage, "removeItem">>) | undefined, options?: PersistOptions): () => void;
//#endregion