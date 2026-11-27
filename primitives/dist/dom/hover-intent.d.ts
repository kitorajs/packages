import { SafePolygonSide } from "../core/safe-polygon.js";
import { HoverIntent, HoverIntentOptions } from "../core/hover-intent.js";
//#region src/dom/hover-intent.d.ts
/** Options for `createHoverTargets`: the hover-intent options, plus how to open and close the popup and the facts the DOM half needs. */
export interface HoverTargetsOptions extends Omit<HoverIntentOptions, "isClickLikeOpen" | "open" | "close" | "scheduler"> {
  /** The clock; default `setTimeout`. */
  readonly scheduler?: HoverIntentOptions["scheduler"];
  /** Open the popup; `event` is the mouse event that caused it and `trigger` the element it happened on, when known. */
  readonly open: (event: Event | undefined, trigger: HTMLElement | undefined) => void;
  /** Close the popup; `event` is the mouse event that caused it, when known. */
  readonly close: (event: Event | undefined, trigger: HTMLElement | undefined) => void;
  /** The popup element, while mounted. */
  readonly floating: () => HTMLElement | null;
  /** The physical side of the trigger the popup sits on, or null when it is not placed yet. */
  readonly side: () => SafePolygonSide | null;
  /** Leaving the trigger toward the popup is judged by the safe polygon. False: leaving just closes after the delay. */
  readonly safePolygon: () => boolean;
  /** The popup was opened by a press on the trigger: hover leave must not close it. */
  readonly openedByPress: () => boolean;
  /** A popup nested in this one is open; the polygon never closes this one under it. */
  readonly hasOpenChild?: () => boolean;
  /** `trigger` is not the one the popup is attached to (one popup, several triggers): entering it while the popup is up moves the popup there at once. */
  readonly isOtherTrigger?: (trigger: HTMLElement) => boolean;
}
/** The DOM half of hover intent: listens on the trigger and the popup and feeds the core state machine. */
export interface HoverTargets {
  /** The core hover-intent state machine the listeners drive. */
  readonly intent: HoverIntent;
  /** Listens on the trigger. Returns the cleanup. */
  attachTrigger(trigger: HTMLElement): () => void;
  /** Listens on the popup. Returns the cleanup. */
  attachPopup(popup: HTMLElement): () => void;
  /** Tell it the open state changed. */
  openChanged(open: boolean, byHover: boolean): void;
  /**
   * A popup nested in this one closed. If the pointer left this popup while that child was open (the leave could not close it then), the
   * close it was owed happens now, after the close delay; if the pointer is back on the popup or its trigger, nothing happens.
   */
  childClosed(): void;
  /**
   * True while the pointer is on its way from the trigger to the popup inside the safe polygon (over neither): what it
   * crosses on the way is not being hovered (Base UI blocks pointer events there; a menu ignores the items it crosses).
   */
  inTransit(): boolean;
  dispose(): void;
}
/** Creates the hover listeners for one popup: mouse events become hover-intent calls, and the safe polygon decides a leave on the way into the popup. */
export declare function createHoverTargets(options: HoverTargetsOptions): HoverTargets;
//#endregion