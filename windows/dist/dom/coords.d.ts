import { Point, Rect } from "../core/geometry.js";
//#region src/dom/coords.d.ts
/** Everything needed to convert a client point, read once per gesture. */
export interface DesktopFrame {
  /** The desktop's border box in viewport pixels (after any CSS transform). */
  readonly rect: Rect;
  /** Viewport px per desktop px on each axis: 0.5 under `transform: scale(0.5)` (W14). */
  readonly scaleX: number;
  readonly scaleY: number;
  /** Border widths, in desktop px: positioned children start inside the border. */
  readonly borderLeft: number;
  readonly borderTop: number;
  readonly scrollLeft: number;
  readonly scrollTop: number;
}
/** Reads the desktop's frame: one `getBoundingClientRect` plus cached box metrics. */
export declare function measureDesktop(el: HTMLElement): DesktopFrame;
/** A client point in desktop coordinates. */
export declare function toDesktopPoint(frame: DesktopFrame, clientX: number, clientY: number): Point;
/** The desktop's bounds in its own coordinates (W46): its padding box, origin at the top-left. */
export declare function desktopBounds(el: HTMLElement): Rect;
//#endregion