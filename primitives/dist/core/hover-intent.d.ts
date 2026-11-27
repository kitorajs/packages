//#region src/core/hover-intent.d.ts
/** What `createHoverIntent` reads: the delays (read at each use) and the popup's state, and how it opens and closes the popup. */
export interface HoverIntentOptions {
  /** Still time over the trigger before opening; 0 means no rest rule. Read at each use, so a delay group can change it. */
  readonly restMs: () => number;
  /** Delay from entering to opening when `restMs` is 0. */
  readonly openDelay: () => number;
  /** Delay from leaving to closing. */
  readonly closeDelay: () => number;
  /** Whether the popup is open. */
  readonly isOpen: () => boolean;
  /** The popup is playing its exit animation. */
  readonly isClosing: () => boolean;
  /** Opening was a press (or the pointer interacted inside the popup): leaving must not close it. */
  readonly isClickLikeOpen: () => boolean;
  readonly open: () => void;
  readonly close: () => void;
  readonly scheduler: {
    readonly start: (ms: number, fn: () => void) => () => void;
  };
}
/** Pointer types that hover: a mouse, or none known yet (a synthetic `mouseenter` before any pointer event). */
export declare function isMouseLike(pointerType: string | undefined): boolean;
/** The hover-intent state machine: the DOM layer reports pointer events and it opens or closes the popup on time. */
export interface HoverIntent {
  /** The pointer entered the trigger. */
  enter(pointerType: string | undefined): void;
  /** The pointer moved over the trigger: restarts the rest timer. */
  move(pointerType: string | undefined): void;
  /** The pointer left the trigger and no polygon decides. Closes after the close delay. */
  leave(pointerType: string | undefined): void;
  /**
   * The pointer entered a trigger the popup is not attached to. Returns true when the popup is open (or closing from a hover close) and
   * should move to that trigger at once: pending timers are cancelled and the caller opens it there. False: nothing to move, `enter` decides.
   */
  retarget(pointerType: string | undefined): boolean;
  /** The pointer entered the popup: a pending close is cancelled. */
  enterPopup(): void;
  /** Close after the close delay now (a polygon verdict, or the pointer left the popup). Delay 0 closes at once. */
  closeWithDelay(pointerType?: string): void;
  /** The open state changed: closing cancels everything pending. `byHover` is true when the change came from hovering. */
  openChanged(open: boolean, byHover: boolean): void;
  /** Cancels timers; call on unmount. */
  dispose(): void;
}
/** Creates the hover-intent state machine for one popup, following the rules at the top of this file. */
export declare function createHoverIntent(options: HoverIntentOptions): HoverIntent;
//#endregion