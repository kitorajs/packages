import { Point } from "../core/geometry.js";
import { Camera } from "../core/camera.js";
import { BoardPointer } from "../core/board.js";
//#region src/dom/pointer.d.ts
/** The pointer position relative to `el`'s top-left corner. */
export declare function localPoint(event: {
  readonly clientX: number;
  readonly clientY: number;
}, el: Element): Point;
/** A pointer event in board terms. `mac` picks ⌘ (true) or Ctrl (false) as the Mod key. */
export declare function toBoardPointer(event: PointerEvent | MouseEvent, el: Element, camera: Camera, panKey?: boolean, mac?: boolean): BoardPointer;
/**
 * What a wheel event means: Ctrl/⌘ + wheel (and trackpad pinch, which browsers send as ctrl-wheel)
 * zooms around the pointer; a plain wheel pans, Shift turning vertical into horizontal.
 */
export declare function readWheel(event: WheelEvent): {
  readonly kind: "zoom";
  readonly factor: number;
} | {
  readonly kind: "pan";
  readonly dx: number;
  readonly dy: number;
};
//#endregion