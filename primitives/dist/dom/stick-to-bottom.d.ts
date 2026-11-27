//#region src/dom/stick-to-bottom.d.ts
/** Within this many px of the bottom counts as "at the bottom", so sub-pixel layout never unsticks. */
export declare const STICK_THRESHOLD_PX = 48;
/** The attribute rows carry by default, for `scrollToItem` and for keeping the reader's place. */
export declare const STICK_ITEM_ATTRIBUTE = "data-message-id";
/** Options for `createStickToBottom`. */
export interface StickToBottomOptions {
  /** Px from the bottom that still counts as at the bottom (default 48). */
  readonly threshold?: number;
  /** Called when "the reader is away from the latest content" flips (show or hide a jump button). */
  readonly onAwayChange?: (away: boolean) => void;
  /**
   * The starting stickiness (default true). A host that controls it passes its value here, calls
   * `setStuck` whenever its value changes, and hears every change the engine makes through
   * `onStuckChange` (the reader scrolled up, reached the bottom, or `toBottom` / `stick` /
   * `scrollToItem` ran).
   */
  readonly defaultStuck?: boolean;
  /** Called when the engine changes stickiness itself (never for `setStuck`). */
  readonly onStuckChange?: (stuck: boolean) => void;
  /** Keep the first visible row in place when content above it changes size, such as older rows prepended (default true). */
  readonly preserveOnPrepend?: boolean;
  /** The attribute that marks a row and holds its id (default `data-message-id`). */
  readonly itemAttribute?: string;
}
/** Where `scrollToItem` puts the row. */
export interface ScrollToItemOptions {
  /** Which edge of the row lines up with the scroller: its top (default), its centre, or its bottom. */
  readonly block?: "start" | "center" | "end";
  readonly smooth?: boolean;
}
/** A scroller kept pinned to its newest content while the reader is at the bottom, from `createStickToBottom`. */
export interface StickToBottom {
  /** Scrolls to the bottom and sticks again. */
  toBottom(smooth?: boolean): void;
  /** Sticks and jumps to the bottom at once (a message the reader just sent). */
  stick(): void;
  isStuck(): boolean;
  /** Whether the reader is away from the latest content (released and not at the bottom). */
  isAway(): boolean;
  /** Applies a host's controlled value: true scrolls to the bottom and follows, false holds the view. Does not call `onStuckChange`. */
  setStuck(stuck: boolean): void;
  /** Scrolls the row whose item attribute equals `id` into view and releases (re-sticking if that lands at the bottom). False when no row has that id. */
  scrollToItem(id: string, options?: ScrollToItemOptions): boolean;
  destroy(): void;
}
/**
 * Keeps `scroller` pinned to its bottom while `content` grows, lets go the moment the reader scrolls
 * UP, sticks again at the bottom, and keeps the reader's place when content above them changes.
 * Layout changes that move scrollTop without the reader (a narrower pane) never unstick it.
 */
export declare function createStickToBottom(scroller: HTMLElement, content: HTMLElement, options?: StickToBottomOptions): StickToBottom;
//#endregion