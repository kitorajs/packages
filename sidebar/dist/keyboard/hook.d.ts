import { NavItem, NavSection } from "../core/model.js";
import { SidebarKeyboardOptions } from "./plugin.js";
//#region src/keyboard/hook.d.ts
/** Options for `useSidebarKeyboard`: the plugin options plus the host's navigate and the opt-in region navigation. */
export interface UseSidebarKeyboardOptions<T> extends SidebarKeyboardOptions {
  /** Navigates to an item (the host's router); the jump and next-unread commands call it. */
  readonly navigate: (item: NavItem<T>) => void;
  /** Also install F6 region navigation (S95). Off by default: an app that already installs it keeps its own. */
  readonly regions?: boolean;
  /** Mount skip links to the regions, first in the sidebar layout (S108); default false. */
  readonly skipLinks?: boolean;
}
/** Installs `sidebarKeyboardPlugin` for this provider's sidebar over `nav` while mounted. */
export declare function useSidebarKeyboard<T>(nav: readonly NavSection<T>[], options: UseSidebarKeyboardOptions<T>): void;
//#endregion