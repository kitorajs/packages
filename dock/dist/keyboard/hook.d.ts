import { DockApi } from "../react/panels.js";
import "../react/index.js";
import { DockKeyboardOptions } from "./plugin.js";
//#region src/keyboard/hook.d.ts
/** Options for `useDockKeyboard`: the plugin's options plus opt-in F6 region navigation. */
export interface UseDockKeyboardOptions extends DockKeyboardOptions {
  /** Also install F6 region navigation (DK94). Off by default: an app that already installs it keeps its own. */
  readonly regions?: boolean;
}
/** Installs `dockKeyboardPlugin(api)` while mounted; a null `api` (the ref before mount) installs nothing. */
export declare function useDockKeyboard(api: DockApi | null, options?: UseDockKeyboardOptions): void;
//#endregion