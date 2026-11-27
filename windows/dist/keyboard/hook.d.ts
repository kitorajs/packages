import { WindowManager } from "../core/manager.js";
import { WindowsKeyboardOptions } from "./plugin.js";
//#region src/keyboard/hook.d.ts
/** Hook options: the plugin's, plus F6 region navigation. */
export interface UseWindowsKeyboardOptions extends WindowsKeyboardOptions {
  /**
   * Also install the keyboard kit's F6 / Shift+F6 region navigation (W98), which
   * visits every window and the taskbar. Off by default: an app that already
   * installs it (one per keyboard) keeps its own.
   */
  readonly regions?: boolean;
}
/**
 * Installs `windowsKeyboardPlugin(manager)` on the nearest `KeyboardProvider`
 * while mounted (W93). Options are read when the manager or keyboard changes,
 * not on every render, so an inline object is fine.
 */
export declare function useWindowsKeyboard<TData>(manager: WindowManager<TData>, options?: UseWindowsKeyboardOptions): void;
//#endregion