import * as React from "react";
//#region src/ui/data-grid-live-tail.d.ts
export interface DataGridLiveTailProps {
  /**
   * Scroll container that owns the rendered rows. Required — the
   * primitive has to know which element to scroll-to-bottom.
   */
  scrollContainerRef: React.RefObject<HTMLElement | null>;
  /**
   * Master switch. When `false`, live tail is dormant; new rows are
   * ignored, no badge shows, no auto-scroll. Toggling false → true
   * jumps the scroll to the bottom and resumes following.
   * @default true
   */
  enabled?: boolean;
  /**
   * Which interactions pause the auto-scroll. v1 supports `'hover'`
   * (any pointer enters the scroll container) and `'manualScroll'`
   * (user scrolls up past `stickThreshold`). Pass an empty array to
   * disable both — useful for kiosk-mode log viewers.
   * @default ["hover", "manualScroll"]
   */
  pauseWhen?: Array<'hover' | 'manualScroll'>;
  /**
   * Distance (in pixels) from the bottom of the scroll container under
   * which we consider the view "stuck to bottom". Above this we
   * transition to paused on manualScroll.
   * @default 48
   */
  stickThreshold?: number;
  /**
   * Where to render the badge relative to the scroll container.
   * `bottom` is Slack-style: a bottom-center floating pill.
   * @default "bottom"
   */
  badgePlacement?: 'bottom' | 'top';
  /** Replace the badge UI entirely. Receives the new-row count + a `resume()` callback. */
  badge?: (args: {
    count: number;
    resume: () => void;
  }) => React.ReactNode;
  /** Extra classes for the badge's wrapper. */
  className?: string;
}
/** Follows new rows like `tail -f`: keeps the scroll container at the bottom, and while paused shows an "N new" badge that resumes following. */
export declare function DataGridLiveTail({ scrollContainerRef, enabled, pauseWhen, stickThreshold, badgePlacement, badge, className }: DataGridLiveTailProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion