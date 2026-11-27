import { SwipeDirection } from "./swipe.js";
//#region src/core/swipe-area.d.ts
/** The drag must reach this share of the popup's size for a slow release to open it. */
export declare const SWIPE_OPEN_RATIO = 0.5;
/** The drawer starts to open once the drag moved this far (px) toward its edge. */
export declare const SWIPE_OPEN_START_DISTANCE = 1;
/** A release at or above this speed (px per ms) toward the open direction opens, however short the drag. */
export declare const SWIPE_OPEN_VELOCITY = 0.1;
/** The distance to pass when the popup's size is unknown (it is not mounted yet). */
export declare const SWIPE_OPEN_FALLBACK_THRESHOLD = 40;
/** The opposite direction: the drawer dismisses toward `down`, so its swipe area opens it toward `up`. */
export declare function oppositeSwipeDirection(direction: SwipeDirection): SwipeDirection;
/** The drag distance that opens a drawer `popupSize` px long along the swipe axis (`null`: not known). */
export declare function swipeOpenThreshold(popupSize: number | null): number;
/** Does a release open the drawer? `displacement` is the drag toward the opening direction, `velocity` the release speed toward it (px per ms). */
export declare function shouldOpenOnRelease(input: {
  readonly displacement: number;
  readonly velocity: number;
  readonly threshold: number;
  readonly direction: SwipeDirection | undefined;
  readonly openDirection: SwipeDirection;
}): boolean;
/** Where the popup is while it is dragged in: how far it still has to travel and the progress that follows. */
export interface SwipeOpenPosition {
  /** `--drawer-swipe-movement-x` in px (the part of the popup still off screen, signed toward where it came from). */
  readonly movementX: number;
  readonly movementY: number;
  /** 0 (closed) to 1 (open). */
  readonly openProgress: number;
  /** `--drawer-swipe-progress` of the backdrop: 1 at rest closed, 0 open (the same variable a dismiss swipe writes). */
  readonly backdropProgress: number;
}
/**
 * The popup's position for a drag of `displacement` px toward the opening direction. The popup starts `closedOffset` px away from
 * its place (its own size, or less when an enter transform leaves it partway) and comes in with the finger; beyond its place the drag
 * is damped. `dismissDirection` is the edge it comes from (the drawer's own `swipeDirection`).
 */
export declare function swipeOpenPosition(input: {
  readonly displacement: number;
  readonly closedOffset: number;
  readonly dismissDirection: SwipeDirection;
}): SwipeOpenPosition;
//#endregion