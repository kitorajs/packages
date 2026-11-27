import * as React from "react";
//#region src/state/use-infinite-scroll.d.ts
/** Options of `useDataGridInfiniteScrollSentinel`: when it is on, what it calls, and the scroll root and margin. */
export interface UseInfiniteScrollSentinelOptions {
  /** Off → observer is detached. Use to gate on `hasMore` + `!loading`. */
  enabled: boolean;
  /** Fires when the sentinel enters the viewport / root's scroll port. */
  onTrigger: () => void;
  /**
   * Scroll container the observer treats as the viewport. Defaults to the
   * browser viewport. Pass when the grid scrolls inside a fixed-height pane.
   */
  rootRef?: React.RefObject<HTMLElement | null>;
  /**
   * Extends the root's intersection rectangle. Use a positive value
   * ("400px") to load the next page *before* the sentinel becomes visible.
   * Default: "200px" — gives a buffer that hides the network latency.
   */
  rootMargin?: string;
}
/** Returns a ref for a sentinel element at the end of the scroll content; `onTrigger` fires when it scrolls into view. */
export declare function useDataGridInfiniteScrollSentinel({ enabled, onTrigger, rootRef, rootMargin }: UseInfiniteScrollSentinelOptions): React.RefObject<HTMLDivElement | null>;
//#endregion