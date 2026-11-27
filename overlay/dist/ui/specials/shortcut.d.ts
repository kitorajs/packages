//#region src/ui/specials/shortcut.d.ts
/** The modifier names a shortcut may use; `mod` is ⌘ on macOS and Ctrl elsewhere. */
export declare const SHORTCUT_MODIFIERS: readonly ["mod", "ctrl", "meta", "alt", "shift"];
/** A shortcut modifier: one of `SHORTCUT_MODIFIERS`. */
export type ShortcutModifier = (typeof SHORTCUT_MODIFIERS)[number];
/** The palette's default: ⌘K on macOS, Ctrl+K elsewhere. */
export declare const DEFAULT_PALETTE_SHORTCUT = "mod+k";
/** A shortcut like `mod+k`, parsed once into its key and modifiers for matching against keyboard events. */
export interface ParsedShortcut {
  /** Lower-cased `KeyboardEvent.key`, e.g. `k`, `/`, `enter`. */
  readonly key: string;
  readonly modifiers: ReadonlySet<ShortcutModifier>;
}
/** `"mod+shift+p"` → key `p` + {mod, shift}. Throws on an empty key so a typo fails at the call, not silently never matching. */
export declare function parseShortcut(spec: string): ParsedShortcut;
/** The event fields the matcher reads (a `KeyboardEvent` satisfies it; tests pass plain objects). */
export interface ShortcutEvent {
  readonly key: string;
  readonly metaKey: boolean;
  readonly ctrlKey: boolean;
  readonly altKey: boolean;
  readonly shiftKey: boolean;
}
/**
 * True when `event` is exactly `shortcut`. `mod` is ⌘ on Apple platforms and
 * Ctrl elsewhere (`apple`); any modifier the shortcut does not name must be up,
 * so `mod+k` does not fire on `mod+shift+k`.
 */
export declare function matchShortcut(shortcut: ParsedShortcut, event: ShortcutEvent, apple: boolean): boolean;
/** macOS / iOS: where `mod` means ⌘. */
export declare function isApplePlatform(): boolean;
/** A short label for the shortcut (`⌘K`, `Ctrl+K`) for hints and `aria-keyshortcuts`-style text. */
export declare function shortcutLabel(shortcut: ParsedShortcut, apple: boolean): string;
//#endregion