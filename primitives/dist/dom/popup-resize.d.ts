import { AnchoredSideRequest } from "../core/placement-geometry.js";
import { ViewportSize } from "../core/popup-viewport.js";
//#region src/dom/popup-resize.d.ts
/** The CSS size of `element`: its computed `width` and `height`, or its offset size when the two disagree (a transform, an unattached element). */
export declare function getCssDimensions(element: HTMLElement): ViewportSize;
/** The two elements a popup resize measures and writes to. */
export interface PopupResizeTargets {
  /** The popup element. */
  readonly popup: HTMLElement;
  /** The positioner element around it. */
  readonly positioner: HTMLElement;
}
/** Options for one `PopupResizer.run`: the popup's side and callbacks around the measurement. */
export interface PopupResizeOptions {
  /** The side the popup is on (logical sides follow `rtl`). */
  readonly side: AnchoredSideRequest;
  /** Whether the layout is right to left (logical sides follow it). */
  readonly rtl: boolean;
  /** The popup is about to be measured at its natural size: the caller stops the animations that would distort it. */
  readonly onMeasureLayout?: () => void;
  /** Measured. `previous` is the size before this content change (null for the first measurement after the popup opened). */
  readonly onMeasureLayoutComplete?: (previous: ViewportSize | null, next: ViewportSize) => void;
}
/** Animates a popup's size when its content changes while it is open, keeping the committed size between runs. */
export interface PopupResizer {
  /** Measure now (the popup just mounted, or its content changed). Returns the cleanup of this run. */
  run(targets: PopupResizeTargets, options: PopupResizeOptions): () => void;
  /** The popup closed: forget the committed size, so the next open measures as an initial render again. */
  reset(): void;
}
/** Creates a popup resizer with no committed size. */
export declare function createPopupResizer(): PopupResizer;
//#endregion