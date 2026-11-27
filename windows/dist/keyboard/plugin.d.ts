import { WindowManager } from "../core/manager.js";
import { WindowsKeyboardMessages } from "./messages.js";
import { KeybindingRule, KeyboardPlugin, Platform } from "@kitora/keyboard";
//#region src/keyboard/plugin.d.ts
/** The plugin's namespace: every command id starts with `window.` (K125). */
export declare const WINDOW_PLUGIN = "window";
/** Every command id, by name, so hosts bind or run them without string typos. */
export declare const WINDOW_COMMANDS: {
  readonly move: "window.move";
  readonly resize: "window.resize";
  readonly snapLeft: "window.snapLeft";
  readonly snapRight: "window.snapRight";
  readonly snapTop: "window.snapTop";
  readonly snapBottom: "window.snapBottom";
  readonly snapTopLeft: "window.snapTopLeft";
  readonly snapTopRight: "window.snapTopRight";
  readonly snapBottomLeft: "window.snapBottomLeft";
  readonly snapBottomRight: "window.snapBottomRight";
  readonly maximize: "window.maximize";
  readonly minimize: "window.minimize";
  readonly restore: "window.restore";
  readonly restoreOrMinimize: "window.restoreOrMinimize";
  readonly toggleMaximize: "window.toggleMaximize";
  readonly close: "window.close";
  readonly cycle: "window.cycle";
  readonly cyclePrevious: "window.cyclePrevious";
  readonly focusTaskbar: "window.focusTaskbar";
  readonly systemMenu: "window.systemMenu";
  readonly showDesktop: "window.showDesktop";
  readonly cascade: "window.cascade";
  readonly tile: "window.tile";
};
/** A window command id, one of the values of `WINDOW_COMMANDS`. */
export type WindowCommandId = (typeof WINDOW_COMMANDS)[keyof typeof WINDOW_COMMANDS];
/** The context keys the plugin provides (K30), read on demand from the manager. */
export declare const WINDOW_CONTEXT_KEYS: {
  /** A window of this desktop is focused. */
  readonly focus: "windowFocus";
  /** The focused window's state (`normal`, `snapped`, …), empty when none. */
  readonly state: "windowState";
  /** How many windows are open. */
  readonly count: "windowCount";
  /** The running keyboard mode (`move`, `size`), empty when none. */
  readonly mode: "windowMoveMode";
};
/** The default keybindings (plugin layer, K37, K127); the user layer overrides any of them. */
export declare const DEFAULT_WINDOW_KEYBINDINGS: readonly KeybindingRule<WindowCommandId>[];
/** The title-bar controls that have a default binding, keyed like the chrome's `keyshortcuts` option (W97). */
declare const CONTROL_COMMANDS: {
  readonly minimize: "window.minimize";
  readonly maximize: "window.maximize";
  readonly close: "window.close";
};
/**
 * `aria-keyshortcuts` for the title-bar controls (W97), from the default
 * bindings on `platform`: pass it to a chrome (`createChrome(preset, {
 * keyshortcuts })`) when the plugin is installed, so the buttons announce keys
 * that really work. A host with its own bindings passes its own map.
 */
export declare function windowKeyShortcuts(platform: Platform, keybindings?: readonly KeybindingRule<WindowCommandId>[]): { readonly [A in keyof typeof CONTROL_COMMANDS]?: string; };
/** Plugin options; every field has a default. */
export interface WindowsKeyboardOptions {
  /** Replaces the default keybindings (K127); `[]` registers commands only. */
  readonly keybindings?: readonly KeybindingRule<WindowCommandId>[];
  /** Where announcements go (W96); default a polite live region the plugin adds to `document`. */
  readonly announce?: (message: string) => void;
  readonly messages?: Partial<WindowsKeyboardMessages>;
  /** The document of the desktop (the taskbar lookup, the system menu, the cycle's modifier release). Default the global one. */
  readonly document?: Document;
  /** Keybinding weight among plugins (K127). */
  readonly weight?: number;
}
/**
 * The windows plugin for one desktop's manager. Install it with
 * `keyboard.plugin(windowsKeyboardPlugin(manager))`; the returned function of
 * `plugin` removes commands, bindings and listeners again.
 */
export declare function windowsKeyboardPlugin<TData>(manager: WindowManager<TData>, options?: WindowsKeyboardOptions): KeyboardPlugin;
//#endregion
export {};