import { WindowManager } from "../core/manager.js";
//#region src/dom/keyboard-mode.d.ts
/** One arrow step, in desktop pixels; Shift takes `KEYBOARD_BIG_STEP_PX`. */
export declare const KEYBOARD_STEP_PX = 10;
/** One Shift+arrow step, in desktop pixels. */
export declare const KEYBOARD_BIG_STEP_PX = 50;
/** Routes keys to `manager`'s keyboard mode while one runs; returns the detach. */
export declare function attachKeyboardModes<TData>(manager: WindowManager<TData>, doc: Document): () => void;
//#endregion