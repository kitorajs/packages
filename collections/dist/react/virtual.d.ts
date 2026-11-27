import { ScrollAlign, VirtualLayout, VirtualRange } from "../core/virtual.js";
import "../core/index.js";
import { ScrollMetrics } from "@kitora/primitives/dom";
import { useScrollMetrics } from "@kitora/primitives/react";
//#region src/react/virtual.d.ts
/** What `useVirtualWindow` returns: the mounted range and the scroller's ref. */
export interface VirtualWindow {
  /** The mounted slice and spacer heights. */
  readonly range: VirtualRange;
  /** Put on the scrolling element. */
  readonly ref: (element: HTMLElement | null) => void;
  /** The scrolling element once mounted, or null. */
  readonly element: HTMLElement | null;
}
/** Windowing over `count` rows of `rowHeight` px; `enabled: false` mounts every row. */
export declare function useVirtualWindow(count: number, rowHeight: number, enabled: boolean): VirtualWindow;
/** `useVirtualList` options. Give `rowHeight` for fixed rows, or `estimateSize` to measure variable-height rows. */
export interface UseVirtualListOptions {
  /** How many rows the list has. */
  readonly count: number;
  /** Fixed row height in px (default 28 when `estimateSize` is absent). */
  readonly rowHeight?: number;
  /** Variable heights: the guess for a row before it is measured; mounted rows are then measured (`measureElement`). */
  readonly estimateSize?: (index: number) => number;
  /** Rows mounted above and below the viewport. @default 6 */
  readonly overscan?: number;
  /** Controlled scroll offset in px; pair with `onScrollOffsetChange`. */
  readonly scrollOffset?: number;
  /** Uncontrolled starting offset in px. */
  readonly defaultScrollOffset?: number;
  /** Called when the scroll offset changes, with the new offset in px. */
  readonly onScrollOffsetChange?: (offset: number) => void;
  /** React key of row `index` (default the index). */
  readonly getItemKey?: (index: number) => string | number;
}
/** One mounted row. */
export interface VirtualItem {
  readonly index: number;
  readonly key: string | number;
  /** Top in px from the content's top. */
  readonly start: number;
  readonly size: number;
}
/** What `useVirtualList` returns. */
export interface VirtualListState {
  /** Put on the scroll viewport. */
  readonly viewportRef: (element: HTMLElement | null) => void;
  /** The rows to mount now. */
  readonly items: readonly VirtualItem[];
  /** The mounted slice and spacer heights. */
  readonly range: VirtualRange;
  /** Height of the content (the spacer). */
  readonly total: number;
  /** Row positions and sizes, fixed or measured. */
  readonly layout: VirtualLayout;
  /** True when rows are measured (`estimateSize` given). */
  readonly measured: boolean;
  /** Scrolls row `index` into view, placed by `align` (default `auto`). */
  readonly scrollToIndex: (index: number, options?: {
    readonly align?: ScrollAlign;
  }) => void;
  /** Scrolls to `offset` px from the top. */
  readonly scrollToOffset: (offset: number) => void;
  /** Ref for a row element with `data-index` in measured mode; its height replaces the estimate. A no-op for fixed rows. */
  readonly measureElement: (element: HTMLElement | null) => (() => void) | undefined;
}
/** See the file header. */
export declare function useVirtualList({ count, rowHeight, estimateSize, overscan, scrollOffset, defaultScrollOffset, onScrollOffsetChange, getItemKey }: UseVirtualListOptions): VirtualListState;
//#endregion
export { type ScrollMetrics, useScrollMetrics };