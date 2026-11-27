//#region src/dom/focus-intent.d.ts
/** What `createFocusIntent` reads (the open state, the delay, the popup) and how it opens and closes the popup. */
export interface FocusIntentOptions {
  /** Whether the popup is open. */
  readonly isOpen: () => boolean;
  /** Open delay in ms; 0 or undefined opens at once. */
  readonly delay: () => number | undefined;
  /** Opens the popup; `trigger` is the element that received focus. */
  readonly open: (event: Event, trigger: HTMLElement) => void;
  /** Closes the popup; `trigger` is the element that lost focus. */
  readonly close: (event: Event, trigger: HTMLElement) => void;
  /** The popup element, so a blur into it does not close it. */
  readonly floating: () => HTMLElement | null;
  /** Focus moved from or to another trigger of the same popup: handled by that trigger. */
  readonly isOtherTrigger?: (node: EventTarget | null) => boolean;
}
/** Focus intent for focus-opened popups (tooltip, preview card): opens on visible focus, closes on blur. */
export interface FocusIntent {
  /** Listens for focus and blur on `trigger`. Returns the cleanup. */
  attach(trigger: HTMLElement): () => void;
  /** The popup was closed by a press or Escape: ignore the next focus-open on this trigger. */
  block(trigger: HTMLElement): void;
  /** Cancels the pending open; call on unmount. */
  dispose(): void;
}
/** Creates the focus intent for one popup, following the rules at the top of this file. */
export declare function createFocusIntent(options: FocusIntentOptions): FocusIntent;
//#endregion