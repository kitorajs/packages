import { Sensor } from "../core/types.js";
//#region src/dom/pointer-sensor.d.ts
/** Schedules one callback before the next paint; returns its cancel. Injected by tests. */
export type FrameScheduler = (callback: () => void) => () => void;
/** `requestAnimationFrame` as a `FrameScheduler`. */
export declare const animationFrame: FrameScheduler;
/** A short buzz when a touch long-press turns into a drag (D11), where the device supports it. */
export declare const LONG_PRESS_VIBRATE_MS = 10;
/** `pointerSensor` options. */
export interface PointerSensorOptions {
  /** Where presses are listened for; default the document. A shadow root or an element scopes the sensor to it. */
  readonly root?: Document | Element | ShadowRoot;
  /** Coalesces moves (D103); default `requestAnimationFrame`. */
  readonly schedule?: FrameScheduler;
  /** Buzz length on touch activation; false turns it off. */
  readonly vibrate?: number | false;
  /** Install the post-drop honey pot for mouse drags (D142); default true. */
  readonly honeypot?: boolean;
}
/**
 * The draggable a press lands on and the element that bounds it for D18, or
 * null when the press does not start a drag: no draggable on the path, a
 * draggable with handles pressed outside them, or an interactive child hit.
 */
export declare function resolvePress(path: readonly Element[], engineId?: string): {
  readonly id: string;
  readonly source: Element;
} | null;
/** The pointer sensor; see the file header. Attaches nothing on a server or without Pointer Events. */
export declare function pointerSensor(options?: PointerSensorOptions): Sensor;
//#endregion