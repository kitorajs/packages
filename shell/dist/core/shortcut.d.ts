//#region src/core/shortcut.d.ts
/** A key chord: `mod` is Meta on Apple platforms and Control elsewhere. */
export interface ShellShortcut {
  readonly key: string;
  readonly mod?: boolean;
  readonly shift?: boolean;
  readonly alt?: boolean;
}
/** The search palette's default chord, Mod+K. */
export declare const SEARCH_SHORTCUT: ShellShortcut;
/** The chord in the keyboard kit's binding grammar (`Mod+Shift+P`). */
export declare function shortcutBinding(shortcut: ShellShortcut): string;
/** `aria-keyshortcuts` for a chord: both mod spellings, since either fires it. */
export declare function ariaKeyShortcuts(shortcut: ShellShortcut): string;
/** The binding seam: attach `handler` for `shortcut` (`title` names it in a cheatsheet), return the detach function. */
export interface ShortcutBinder {
  bind(shortcut: ShellShortcut, handler: () => void, info: {
    readonly title: string;
  }): () => void;
}
//#endregion