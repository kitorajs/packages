import { NavItem, NavSection } from "../core/model.js";
import { PaletteProvider } from "@kitora/keyboard";
//#region src/keyboard/palette.d.ts
/** One palette row of a nav item: what to show and the item it goes to. */
export interface SidebarPaletteEntry<T = unknown> {
  readonly id: string;
  readonly label: string;
  /** The section and ancestor labels, outermost first, joined with " › ". */
  readonly detail: string;
  readonly keywords: readonly string[];
  readonly item: NavItem<T>;
}
/** Separator of the path detail. */
export declare const PALETTE_PATH_SEPARATOR = " › ";
/** Every navigable item (with an href, not disabled) as a palette entry, in nav order. */
export declare function sidebarPaletteItems<T>(sections: readonly NavSection<T>[]): readonly SidebarPaletteEntry<T>[];
/** Options for `sidebarPaletteProvider`: its id, title, prefix, placeholder and row limit. */
export interface SidebarPaletteOptions {
  /** Provider id; default `sidebar`. */
  readonly id?: string;
  /** The root-page row and the page title; default "Go to…". */
  readonly title?: string;
  /** Typing this first jumps into the provider; default `@`. */
  readonly prefix?: string;
  readonly placeholder?: string;
  /** Rows shown at most; default 50. */
  readonly limit?: number;
}
/** A palette provider over the nav: `nav` is read on every query, so it always lists the current items. */
export declare function sidebarPaletteProvider<T>(nav: () => readonly NavSection<T>[], navigate: (item: NavItem<T>) => void, options?: SidebarPaletteOptions): PaletteProvider;
//#endregion