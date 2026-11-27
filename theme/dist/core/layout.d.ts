import { DesignLanguage } from "./language.js";
//#region src/core/layout.d.ts
/**
 * The windows kit's chrome presets (`CHROMES[windowChrome]`): Kitora's neutral bar, macOS traffic lights, Windows 11 caption buttons,
 * a Material top app bar, a GNOME header bar (centred title, a round close button), the classic Retro title bar (a navy band, bevelled
 * buttons) and Terminal's one inverse line.
 */
export declare const LAYOUT_WINDOW_CHROMES: readonly ["neutral", "mac", "windows", "material", "gnome", "retro", "terminal"];
/** One of {@link LAYOUT_WINDOW_CHROMES}: the windows kit's chrome preset. */
export type LayoutWindowChrome = (typeof LAYOUT_WINDOW_CHROMES)[number];
/** Where a window's toolbar goes: a bar below the title bar, or inside the title bar (macOS's unified toolbar). The windows kit's `ChromeOptions.toolbar`. */
export declare const LAYOUT_TOOLBAR_PLACEMENTS: readonly ["below-title", "in-title"];
/** One of {@link LAYOUT_TOOLBAR_PLACEMENTS}: where a window's toolbar goes. */
export type LayoutToolbarPlacement = (typeof LAYOUT_TOOLBAR_PLACEMENTS)[number];
/** The shell's header: beside the sidebar (`content`) or across the full width above it (`full`). The shell's `headerPlacement`. */
export declare const LAYOUT_HEADER_PLACEMENTS: readonly ["content", "full"];
/** One of {@link LAYOUT_HEADER_PLACEMENTS}: where the shell's header goes. */
export type LayoutHeaderPlacement = (typeof LAYOUT_HEADER_PLACEMENTS)[number];
/** The sidebar panel: opaque, or translucent so what is behind it shows through blurred (a macOS source list). The sidebar kit's `surface`. */
export declare const LAYOUT_SIDEBAR_SURFACES: readonly ["solid", "translucent"];
/** One of {@link LAYOUT_SIDEBAR_SURFACES}: an opaque or translucent sidebar. */
export type LayoutSidebarSurface = (typeof LAYOUT_SIDEBAR_SURFACES)[number];
/** How the active sidebar row is marked: a tinted fill with a full-height accent bar (`bar`), the fill alone (`fill`, a macOS source list), or a neutral fill with a short accent pill (`pill`, a Windows 11 navigation pane). The sidebar kit's `activeRow`. */
export declare const LAYOUT_ACTIVE_ROWS: readonly ["bar", "fill", "pill"];
/** One of {@link LAYOUT_ACTIVE_ROWS}: how the active sidebar row is marked. */
export type LayoutActiveRow = (typeof LAYOUT_ACTIVE_ROWS)[number];
/** What runs along a desktop's bottom edge: nothing (`none`), the windows kit's `DesktopDock` (`dock`, macOS) or its `Taskbar` (`taskbar`, Windows 11). The host renders the one named inside or below its `Desktop`. */
export declare const LAYOUT_APP_SWITCHERS: readonly ["none", "dock", "taskbar"];
/** One of {@link LAYOUT_APP_SWITCHERS}: what runs along a desktop's bottom edge. */
export type LayoutAppSwitcher = (typeof LAYOUT_APP_SWITCHERS)[number];
/** How the app's navigation is drawn: the full sidebar, or an icon rail (Material's navigation rail; the sidebar kit's collapsed rail, its labels in tooltips). */
export declare const LAYOUT_NAVIGATIONS: readonly ["sidebar", "rail"];
/** One of {@link LAYOUT_NAVIGATIONS}: a full sidebar or an icon rail. */
export type LayoutNavigation = (typeof LAYOUT_NAVIGATIONS)[number];
/** A status line along the bottom of the app (the shell's `ShellStatusBar` as its footer): none, or one line (a Retro status bar, Terminal's status line). */
export declare const LAYOUT_STATUS_BARS: readonly ["none", "line"];
/** One of {@link LAYOUT_STATUS_BARS}: whether the app has a status line. */
export type LayoutStatusBar = (typeof LAYOUT_STATUS_BARS)[number];
/** Where the app header's title sits: at the start, or centred (a GNOME header bar). */
export declare const LAYOUT_HEADER_TITLES: readonly ["start", "center"];
/** One of {@link LAYOUT_HEADER_TITLES}: where the header's title sits. */
export type LayoutHeaderTitle = (typeof LAYOUT_HEADER_TITLES)[number];
/** One layout preset. */
export interface LayoutPreset {
  /** Stable id, what `DesignLanguage.layout` names. */
  readonly id: string;
  readonly label: string;
  readonly windowChrome: LayoutWindowChrome;
  readonly toolbar: LayoutToolbarPlacement;
  readonly headerPlacement: LayoutHeaderPlacement;
  readonly sidebarSurface: LayoutSidebarSurface;
  readonly activeRow: LayoutActiveRow;
  readonly appSwitcher: LayoutAppSwitcher;
  readonly navigation: LayoutNavigation;
  readonly statusBar: LayoutStatusBar;
  readonly headerTitle: LayoutHeaderTitle;
}
/** Today's layout: the neutral chrome, a toolbar below the title, the header beside an opaque sidebar, no dock or taskbar. */
export declare const KITORA_LAYOUT: LayoutPreset;
/** macOS: traffic lights, the toolbar merged into the title bar, a translucent source-list sidebar, a dock. */
export declare const MACOS_LAYOUT: LayoutPreset;
/** Windows 11: caption buttons on the right, a command bar below the title, the header across a navigation pane whose active row has a short accent pill, a taskbar. */
export declare const WINDOWS_LAYOUT: LayoutPreset;
/** Material 3: a top app bar across the full width, a navigation rail whose active item is filled, no dock or taskbar. */
export declare const MATERIAL_LAYOUT: LayoutPreset;
/** GNOME (libadwaita): a header bar holding the toolbar with the title centred, a sidebar beside it whose active row is filled. */
export declare const GNOME_LAYOUT: LayoutPreset;
/** Retro (Windows 95): the classic navy title bar, a toolbar below it, a status bar along the bottom, a taskbar. */
export declare const RETRO_LAYOUT: LayoutPreset;
/** Terminal: one inverse line for a title bar, the header across the full width, a status line, no dock or taskbar. */
export declare const TERMINAL_LAYOUT: LayoutPreset;
/** Every built-in preset; `kitora` first. */
export declare const LAYOUT_PRESETS: readonly LayoutPreset[];
/** The ids a language's `layout` may name. */
export declare const LAYOUT_PRESET_IDS: readonly string[];
/** A preset by id; `kitora` for no id or one that is not built in. */
export declare function layoutPreset(id: string | undefined): LayoutPreset;
/** The preset a language asks for (its `layout`), or `kitora` when it names none. */
export declare function layoutFor(language: Pick<DesignLanguage, "layout">): LayoutPreset;
//#endregion