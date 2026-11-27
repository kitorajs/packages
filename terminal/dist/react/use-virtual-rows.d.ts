import { VirtualWindow } from "../core/virtual.js";
import { RefCallback } from "react";
//#region src/react/use-virtual-rows.d.ts
/** Options for {@link useVirtualRows}: the row count, the fixed row height and the overscan. */
export interface UseVirtualRowsOptions {
  readonly count: number;
  readonly rowHeight: number;
  readonly overscan?: number;
}
/** The visible window of rows plus the ref to attach to the scrolling element. */
export interface VirtualRows extends VirtualWindow {
  /** Attach to the scrolling element. */
  readonly ref: RefCallback<HTMLElement>;
  /** The scrolling element, once mounted. */
  readonly element: HTMLElement | null;
}
/** Tracks a scroll element and returns which fixed-height rows to render, re-rendering only when that band changes. */
export declare function useVirtualRows({ count, rowHeight, overscan }: UseVirtualRowsOptions): VirtualRows;
//#endregion