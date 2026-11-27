import { WindowManager, WindowSnapshot } from "../core/manager.js";
import { WindowChrome, WindowData } from "../react/context.js";
import { WindowAction } from "../react/parts.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/chrome.d.ts
/**
 * The presets: Kitora's neutral bar, macOS traffic lights, Windows 11 caption buttons, a Material top app bar, a GNOME header bar
 * (centred title, one round close button), the classic Retro title bar (a navy band, bevelled buttons) and Terminal's one inverse line.
 * The neutral, Material, GNOME, Retro and Terminal frames read the page's tokens, so they follow a design language's palette.
 */
export declare const CHROME_PRESETS: readonly ["neutral", "mac", "windows", "material", "gnome", "retro", "terminal"];
/** A chrome preset name, one of `CHROME_PRESETS`. */
export type ChromePreset = (typeof CHROME_PRESETS)[number];
/** A host-defined title-bar button (W125). */
export interface CustomControl {
  readonly key: string;
  readonly label: string;
  readonly icon: ReactNode;
  /** For a toggle: whether it is on for this window (renders `aria-pressed`). */
  readonly pressed?: (window: WindowSnapshot<WindowData>) => boolean;
  /** Gets the window's id and the manager, so a control can act on the window (pin it on top, collapse it). */
  readonly onClick: (windowId: string, manager: WindowManager<WindowData>) => void;
}
/** One entry of a title bar's control list: a built-in action or a custom button. */
export type ChromeControl = WindowAction | CustomControl;
/** Preset options; every one has the preset's default. */
export interface ChromeOptions {
  /** Controls in display order (W125): add, remove, reorder. Default per preset (minimise, maximise, close; macOS: close, minimise, maximise). */
  readonly controls?: readonly ChromeControl[];
  /** `aria-keyshortcuts` per action (W97), filled by the keyboard plugin's bindings once bound. */
  readonly keyshortcuts?: Partial<{ readonly [A in WindowAction]: string; }>;
  /** The snap layouts flyout on maximise (W36); default on for macOS and Windows. */
  readonly snapLayouts?: boolean;
  /** Where a `<WindowToolbar>` in the window's content goes: a bar below the title (default) or inside the title bar. */
  readonly toolbar?: ToolbarPlacement;
}
/** Where a window's toolbar goes. */
export declare const TOOLBAR_PLACEMENTS: readonly ["below-title", "in-title"];
/** A toolbar placement, one of `TOOLBAR_PLACEMENTS`. */
export type ToolbarPlacement = (typeof TOOLBAR_PLACEMENTS)[number];
/** What a host runs along the desktop's bottom edge: nothing, a `DesktopDock` (macOS) or a `Taskbar` (Windows 11). A design language's layout preset names one (`appSwitcher`). */
export declare const APP_SWITCHERS: readonly ["none", "dock", "taskbar"];
/** An app switcher kind, one of `APP_SWITCHERS`. */
export type AppSwitcher = (typeof APP_SWITCHERS)[number];
export interface WindowToolbarProps {
  /** The toolbar's buttons and fields. */
  readonly children: ReactNode;
  /** Class name for the toolbar element. */
  readonly className?: string;
}
/**
 * A window's toolbar. Put it anywhere in the window's content: the chrome renders it in a bar between the title bar and
 * the body (it never scrolls away), or inside the title bar under `toolbar: "in-title"`, where its empty space still drags
 * the window like the rest of the title bar (its buttons, fields and menus do not, as anywhere in a title bar).
 * Outside a preset chrome it renders in place. It is a plain container: put a toolbar (`@kitora/ui/toolbar`) or
 * buttons inside it.
 */
export declare function WindowToolbar({ children, className }: WindowToolbarProps): import("react/jsx-runtime").JSX.Element | null;
/** Builds one preset's chrome. */
export declare function createChrome(preset: ChromePreset, options?: ChromeOptions): WindowChrome;
/** The presets with their defaults. */
export declare const neutralChrome: WindowChrome;
/** The macOS preset: traffic-light controls on the left, with the snap layouts flyout. */
export declare const macChrome: WindowChrome;
/** The Windows 11 preset: caption buttons on the right, with the snap layouts flyout. */
export declare const windowsChrome: WindowChrome;
/** The Material preset: a top app bar that reads the page's tokens. */
export declare const materialChrome: WindowChrome;
/** The GNOME preset: a header bar with a centred title and one round close button. */
export declare const gnomeChrome: WindowChrome;
/** The Retro preset: a classic navy title band with bevelled buttons. */
export declare const retroChrome: WindowChrome;
/** The Terminal preset: one inverse line as the title bar. */
export declare const terminalChrome: WindowChrome;
/** Preset by name, for a switcher. */
export declare const CHROMES: { readonly [P in ChromePreset]: WindowChrome; };
//#endregion