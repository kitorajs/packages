import { ScrollToItemOptions } from "../dom/stick-to-bottom.js";
import * as React from "react";
//#region src/react/use-stick-to-bottom.d.ts
/** Options for `useStickToBottom`. A number is the `threshold` alone (the ai-chat kit's original signature). */
export interface UseStickToBottomOptions {
  /** Px from the bottom that still counts as at the bottom (default 48). */
  readonly threshold?: number;
  /** Controlled stickiness: true follows the newest content, false holds the view where it is. */
  readonly stuck?: boolean;
  /** Uncontrolled starting stickiness (default true). */
  readonly defaultStuck?: boolean;
  /** Called when the reader (or `toBottom`, `stick`, `scrollToItem`) changes stickiness. */
  readonly onStuckChange?: (stuck: boolean) => void;
  /** Keep the first visible row in place when older rows are inserted above it (default true). */
  readonly preserveOnPrepend?: boolean;
  /** The attribute that marks a row and holds its id (default `data-message-id`). */
  readonly itemAttribute?: string;
}
/** The refs, state and actions that keep a scroller pinned to its newest content. */
export interface StickToBottomController<S extends HTMLElement = HTMLDivElement, C extends HTMLElement = HTMLDivElement> {
  /** The scrolling element. */
  readonly scrollerRef: React.RefObject<S | null>;
  /** The element inside the scroller that grows with the content. */
  readonly contentRef: React.RefObject<C | null>;
  /** True while the reader has scrolled up, away from the latest content. */
  readonly away: boolean;
  /** True while the view follows the newest content. */
  readonly stuck: boolean;
  /** Scrolls to the bottom and follows again. */
  readonly toBottom: (smooth?: boolean) => void;
  /** Follows and jumps to the bottom at once (a message the reader just sent). */
  readonly stick: () => void;
  /** Scrolls the row with that id into view (and stops following unless it lands at the bottom); false when no row has it. */
  readonly scrollToItem: (id: string, options?: ScrollToItemOptions) => boolean;
  /** Reads the engine's stickiness now (no render needed). */
  readonly isStuck: () => boolean;
}
/** Keeps a scroller pinned to its newest content while the reader is at the bottom; `away` drives a jump-to-latest button. */
export declare function useStickToBottom<S extends HTMLElement = HTMLDivElement, C extends HTMLElement = HTMLDivElement>(options?: number | UseStickToBottomOptions): StickToBottomController<S, C>;
//#endregion