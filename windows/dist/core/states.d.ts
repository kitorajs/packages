import { WindowState } from "./vocabulary.js";
//#region src/core/states.d.ts
/** A window's state and its restore stack (bottom first). */
export interface StateCore {
  readonly state: WindowState;
  readonly restoreStack: readonly WindowState[];
}
/** The state every window starts in, with nothing to restore. */
export declare const NORMAL_STATE: StateCore;
/** A state other than `normal`: the ones a window enters; `normal` is reached by `restore` or by moving it. */
export type EnterableState = Exclude<WindowState, "normal">;
/** What a window allows (W12, W17): the manager checks these before any transition. */
export interface WindowCapabilities {
  readonly movable: boolean;
  readonly resizable: boolean;
  readonly closable: boolean;
  readonly minimizable: boolean;
  readonly maximizable: boolean;
}
/** Everything allowed: the default for a window that names no capabilities. */
export declare const ALL_CAPABILITIES: WindowCapabilities;
/**
 * True when a window with `caps` may enter `target`. Snapping resizes, so it
 * needs `resizable`; maximise and fullscreen need `maximizable`; minimise needs
 * `minimizable`. Entering the state it is already in is not a transition.
 */
export declare function canEnter(current: WindowState, target: EnterableState, caps: WindowCapabilities): boolean;
/** `core` after entering `target` (the caller checked `canEnter`). Snapped → snapped keeps the stack (a different zone). */
export declare function enterState(core: StateCore, target: EnterableState): StateCore;
/** `core` after one `restore`: the top of the restore stack, else `normal`; null when already normal (nothing to do). */
export declare function restoreState(core: StateCore): StateCore | null;
//#endregion