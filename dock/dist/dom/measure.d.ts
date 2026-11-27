import { Orientation } from "../core/vocabulary.js";
//#region src/dom/measure.d.ts
/** Inner size of `el` along `orientation` in CSS px (content box). */
export declare function sizeAlong(el: Element, orientation: Orientation): number;
/**
 * Calls `onSize(px)` with `el`'s size along `orientation` now and whenever it
 * changes. Returns the disposer. Without ResizeObserver (old jsdom) it reports
 * once and never again.
 */
export declare function observeSize(el: Element, orientation: Orientation, onSize: (px: number) => void): () => void;
/** Calls `onBox(width, height)` with `el`'s size whenever it changes (DK88's `resized` event); never for a zero box. Returns the disposer. */
export declare function observeBox(el: Element, onBox: (width: number, height: number) => void): () => void;
//#endregion