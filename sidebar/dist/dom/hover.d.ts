//#region src/dom/hover.d.ts
/** Rest time before a peek opens, ms (Notion's and Arc's feel). */
export declare const PEEK_ENTER_MS = 150;
/** Grace time before a peek closes after the pointer leaves, ms. */
export declare const PEEK_LEAVE_MS = 300;
/** A delayed open/close controller for the hover-peek and rail flyouts; made by `createHoverIntent`. */
export interface HoverIntent {
  /** The pointer is over the hot zone or the opened surface. */
  enter(): void;
  /** The pointer left them. */
  leave(): void;
  /** Open or close now (a click, Escape), cancelling a pending change. */
  set(open: boolean): void;
  /** Clear timers (unmount). */
  dispose(): void;
}
/** A hover intent calling `onChange` when the open state flips (tests drive it with fake timers). */
export declare function createHoverIntent(onChange: (open: boolean) => void, options?: {
  readonly enterMs?: number;
  readonly leaveMs?: number;
}): HoverIntent;
//#endregion