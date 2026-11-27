import { SwipeDirection } from "../../core/swipe.js";
import { SwipeReleaseInfo, SwipeSnapshot } from "../../dom/swipe.js";
import * as React from "react";
//#region src/react/toast/use-toast-swipe.d.ts
/** What `useToastSwipe` takes: the element, the allowed directions, the dismiss threshold, and the callbacks. */
export interface UseToastSwipeOptions {
  /** The toast's element: its size and transform are measured and the pointer is captured on it. */
  readonly element: () => HTMLElement | null;
  /** False turns swiping off (an anchored toast, a toast that cannot be dismissed). */
  readonly enabled: boolean;
  readonly directions: readonly SwipeDirection[];
  /** Distance (px) past which a released swipe dismisses; a function gets the element and the direction. Default 40. */
  readonly swipeThreshold?: number | ((element: HTMLElement, direction: SwipeDirection) => number) | undefined;
  /** Decides a release: `true` dismiss, `false` stay, `undefined` leave it to the distance rule. */
  readonly onRelease?: ((info: SwipeReleaseInfo) => boolean | undefined) | undefined;
  readonly onSwipeStart?: (() => void) | undefined;
  readonly onDismiss: (direction: SwipeDirection) => void;
}
/** The pointer handlers to spread on the toast element. */
export interface ToastSwipeHandlers {
  readonly onPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  readonly onPointerMove: (event: React.PointerEvent<HTMLElement>) => void;
  readonly onPointerUp: (event: React.PointerEvent<HTMLElement>) => void;
  readonly onPointerCancel: () => void;
}
/** What `useToastSwipe` returns: the gesture's live state, and the handlers to spread on the toast. */
export interface UseToastSwipeReturn {
  readonly snapshot: SwipeSnapshot;
  readonly handlers: ToastSwipeHandlers;
}
/** A toast's swipe-to-dismiss gesture, driven by pointer events on its element; spread `handlers` on the element. */
export declare function useToastSwipe(options: UseToastSwipeOptions): UseToastSwipeReturn;
//#endregion