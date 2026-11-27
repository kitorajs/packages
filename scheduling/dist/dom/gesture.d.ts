//#region src/dom/gesture.d.ts
/** Pixels the pointer must travel before a press counts as a drag rather than a click. */
export declare const DRAG_THRESHOLD_PX = 4;
/** The callbacks and options of a pointer drag gesture started by `startGesture`. */
export interface GestureCallbacks {
  /** Every pointer move after the threshold, and every auto-scrolled frame (with the last move). */
  readonly onMove: (event: PointerEvent) => void;
  /** Release. `moved` is false for a plain click. */
  readonly onEnd: (event: PointerEvent, moved: boolean) => void;
  /** Escape, pointercancel, or the window losing focus. */
  readonly onCancel?: () => void;
  readonly threshold?: number;
  /** Scroll the scroller under the pointer near its edge while dragging. Default true. */
  readonly autoScroll?: boolean;
}
/** Starts tracking from a pointerdown; returns a function that aborts the gesture. */
export declare function startGesture(down: {
  readonly clientX: number;
  readonly clientY: number;
  readonly pointerId: number;
}, callbacks: GestureCallbacks): () => void;
//#endregion