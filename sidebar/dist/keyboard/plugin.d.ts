import { Band } from "../core/vocabulary.js";
import { NavItem, NavSection } from "../core/model.js";
import { SidebarStore } from "../core/state.js";
import { KeybindingRule, KeyboardPlugin } from "@kitora/keyboard";
//#region src/keyboard/plugin.d.ts
/** The plugin's namespace: every command id starts with `sidebar.` (K125). */
export declare const SIDEBAR_PLUGIN = "sidebar";
/** Every fixed command id, by name, so hosts bind or run them without string typos. */
export declare const SIDEBAR_COMMANDS: {
  readonly toggle: "sidebar.toggle";
  readonly focus: "sidebar.focus";
  readonly nextSection: "sidebar.nextSection";
  readonly previousSection: "sidebar.previousSection";
  readonly nextUnread: "sidebar.nextUnread";
  readonly previousUnread: "sidebar.previousUnread";
  readonly collapseAll: "sidebar.collapseAll";
};
/** A sidebar command id: one of `SIDEBAR_COMMANDS` or an item's `sidebar.goTo.<id>`. */
export type SidebarCommandId = (typeof SIDEBAR_COMMANDS)[keyof typeof SIDEBAR_COMMANDS] | `sidebar.goTo.${string}`;
/** `sidebar.goTo.<item id>`: the jump command of an item with a `shortcut`. */
export declare const goToCommand: (id: string) => `sidebar.goTo.${string}`;
/** The context keys the plugin provides (K30), read on demand. */
export declare const SIDEBAR_CONTEXT_KEYS: {
  /** Focus is inside the sidebar panel. */
  readonly focus: "sidebarFocus";
  /** The desktop panel is collapsed (rail or hidden). */
  readonly collapsed: "sidebarCollapsed";
};
/** The default keybindings (plugin layer); the user layer overrides any of them. Item jumps come from the items' `shortcut`. */
export declare const DEFAULT_SIDEBAR_KEYBINDINGS: readonly KeybindingRule<SidebarCommandId>[];
/** Command titles (palette, cheatsheet); replace any to translate (S113). */
export interface SidebarKeyboardMessages {
  readonly category: string;
  readonly toggle: string;
  readonly focus: string;
  readonly nextSection: string;
  readonly previousSection: string;
  readonly nextUnread: string;
  readonly previousUnread: string;
  readonly collapseAll: string;
  goTo(label: string): string;
}
/** The English command titles the plugin uses when no `messages` are passed. */
export declare const DEFAULT_SIDEBAR_KEYBOARD_MESSAGES: SidebarKeyboardMessages;
/** What the commands act on; `useSidebarKeyboard` builds it from the provider. */
export interface SidebarKeyboardTarget<T = unknown> {
  readonly store: SidebarStore;
  /** The nav as the host currently renders it. */
  nav(): readonly NavSection<T>[];
  /** The panel element (`nav` landmark), or null while it is not mounted. */
  element(): HTMLElement | null;
  band(): Band;
  /** The active item id (from the location), or null. */
  activeId(): string | null;
  /** Navigates to an item: the host's router (the same function the tree's `onNavigate` uses). */
  navigate(item: NavItem<T>): void;
}
/** Options for `sidebarKeyboardPlugin`: replacement keybindings, item shortcuts, titles and the plugin weight. */
export interface SidebarKeyboardOptions {
  /** Replaces the default keybindings; `[]` registers commands only. Item `shortcut`s are bound either way unless `itemShortcuts` is false. */
  readonly keybindings?: readonly KeybindingRule<SidebarCommandId>[];
  /** Bind each item's `shortcut` to its Go to command (S57, S96); default true. */
  readonly itemShortcuts?: boolean;
  readonly messages?: Partial<SidebarKeyboardMessages>;
  readonly weight?: number;
}
/** True for an item a "next unread" stops at: unread, or with mentions. */
export declare function isUnread(item: NavItem<unknown>): boolean;
/**
 * The next (or previous) unread item after `fromId` in nav order, wrapping;
 * null when nothing is unread. `fromId` null starts from the top.
 */
export declare function nextUnread<T>(sections: readonly NavSection<T>[], fromId: string | null, direction: 1 | -1): NavItem<T> | null;
/** Focuses the sidebar's current row: the roving item that holds the tab stop, else the first one. */
export declare function focusSidebar(element: HTMLElement | null): boolean;
/**
 * The sidebar plugin over one sidebar (`target`, usually built by
 * `useSidebarKeyboard`). Install with `keyboard.plugin(sidebarKeyboardPlugin(target))`.
 */
export declare function sidebarKeyboardPlugin<T>(target: SidebarKeyboardTarget<T>, options?: SidebarKeyboardOptions): KeyboardPlugin;
//#endregion