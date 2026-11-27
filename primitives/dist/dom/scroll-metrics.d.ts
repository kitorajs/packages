//#region src/dom/scroll-metrics.d.ts
/** A scroller's vertical offset and visible height, the part the virtual window needs. */
export interface ScrollMetrics {
  readonly top: number;
  readonly height: number;
}
/** Everything about a scroller's size and position. */
export interface FullScrollMetrics {
  readonly top: number;
  readonly left: number;
  /** `clientHeight` */
  readonly height: number;
  /** `clientWidth` */
  readonly width: number;
  readonly scrollHeight: number;
  readonly scrollWidth: number;
}
/** Read `element`'s metrics now. */
export declare function readScrollMetrics(element: HTMLElement): FullScrollMetrics;
/**
 * Call `onChange` with `element`'s metrics now, on every scroll, and whenever it is resized. Returns the
 * function that stops it. Without `ResizeObserver` (old browsers, a test) only scrolls are followed.
 */
export declare function observeScrollMetrics(element: HTMLElement, onChange: (metrics: FullScrollMetrics) => void): () => void;
//#endregion