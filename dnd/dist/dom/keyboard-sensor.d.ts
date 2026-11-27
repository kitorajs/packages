import { A11yPolicy } from "../core/vocabulary.js";
import { Sensor } from "../core/types.js";
import { KeyboardMode } from "./env.js";
//#region src/dom/keyboard-sensor.d.ts
/** Keys that pick up and drop. */
export declare const GRAB_KEYS: readonly string[];
/** The key that cancels. */
export declare const CANCEL_KEY = "Escape";
/** The key that moves between containers (grab-arrow) or targets (clipboard) while holding. */
export declare const TAB_KEY = "Tab";
/** With Ctrl or Cmd: picks up (cut) and drops (paste) under the clipboard policy (D110). */
export declare const CUT_KEY = "x";
/** With Ctrl or Cmd: drops (paste) the held item under the clipboard policy (D110). */
export declare const PASTE_KEY = "v";
/** Default px of one nudge in `depth` / `free` mode when the surface sets no `data-dnd-step`. */
export declare const DEFAULT_KEYBOARD_STEP = 8;
/** Shift multiplies a `free` nudge by this, for long moves across a canvas. */
export declare const FAST_NUDGE_FACTOR = 4;
/** `keyboardSensor` options. */
export interface KeyboardSensorOptions {
  /** Where keys are listened for and targets are looked up; default the document. */
  readonly root?: Document | Element | ShadowRoot;
  /** The policy where no `data-dnd-a11y` ancestor names one; default `grab-arrow`. */
  readonly policy?: A11yPolicy;
}
/**
 * Leaf drop targets in document order: a target that contains other targets
 * is stepped through by its children. With `engineId`, only that engine's
 * targets (a page can hold several engines). With `accepts` (the drag's
 * `SensorContext.accepts`), only targets that take the held item: a refusing
 * target is no stop at all (an arrow onto it would be a press that does
 * nothing, e.g. the outliner row's own group), and a target whose children
 * all refuse is a leaf again.
 */
export declare function keyboardStops(root: Document | Element | ShadowRoot, engineId?: string, accepts?: (targetId: string) => boolean): string[];
/** The policy of the surface `el` sits in (see the file header). */
export declare function policyOf(el: Element, fallback?: A11yPolicy): A11yPolicy;
/** The arrow mode and nudge size of the surface `el` sits in. */
export declare function keyboardModeOf(el: Element): {
  readonly mode: KeyboardMode;
  readonly step: number;
};
/** The keyboard sensor; see the file header. */
export declare function keyboardSensor(options?: KeyboardSensorOptions): Sensor;
//#endregion