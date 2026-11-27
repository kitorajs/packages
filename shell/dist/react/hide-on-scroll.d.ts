import { RefObject } from "react";
//#region src/react/hide-on-scroll.d.ts
/** What scrolls: an element, the window, or nothing yet. */
export type ScrollTarget = HTMLElement | Window | null;
/** Which bar {@link useHideOnScroll} watches, and over which scroll container. */
export interface HideOnScrollOptions {
  /** Whether the bar may hide; off, it never hides. */
  readonly enabled: boolean;
  /** The bar, for the focus rule and to find the default scroll container. */
  readonly barRef: RefObject<HTMLElement | null>;
  /** The scroll container; default the enclosing shell's main region (`[data-shell-main]`), else the window. */
  readonly target?: () => ScrollTarget;
}
/** Whether the bar is hidden now; false whenever `enabled` is false. */
export declare function useHideOnScroll({ enabled, barRef, target }: HideOnScrollOptions): boolean;
//#endregion