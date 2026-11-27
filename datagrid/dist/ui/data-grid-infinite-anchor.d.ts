import * as React from "react";
//#region src/ui/data-grid-infinite-anchor.d.ts
export interface DataGridInfiniteAnchorProps {
  /** Which end of the list this anchor loads: `up` prepends earlier rows, `down` appends later ones. */
  direction: 'up' | 'down';
  /** Scroll container that owns the rows. Defaults to the browser
   *  viewport. Pass when the grid scrolls inside a fixed-height pane. */
  rootRef?: React.RefObject<HTMLElement | null>;
  /** Buffer past the root rect that should still count as "visible".
   *  Default `"200px"`. */
  rootMargin?: string;
  /** Replace the default "Loading more…" UI. */
  children?: React.ReactNode;
  /** Replace the default "end-of-list" UI shown when `hasMore` is false.
   *  The default ("End of list") is shown only by the `down` anchor, and
   *  only once the first page has loaded with rows: an `up` anchor with
   *  nothing before it sits at the START of the list, so it renders
   *  nothing unless you pass an `endSlot` (e.g. "Start of list"). */
  endSlot?: React.ReactNode;
  /** Extra classes for the anchor element. */
  className?: string;
}
/**
 * A sentinel at one end of the rows that loads the next page in `infinite` mode when it scrolls into view, with a loading spinner and an end-of-list note.
 */
export declare function DataGridInfiniteAnchor({ direction, rootRef, rootMargin, children, endSlot, className }: DataGridInfiniteAnchorProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion