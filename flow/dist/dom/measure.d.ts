import { SizeMap } from "../core/model.js";
//#region src/dom/measure.d.ts
/** The part of ResizeObserver the canvas uses to watch node wrappers. */
export interface SizeObserver {
  observe(el: Element): void;
  unobserve(el: Element): void;
  disconnect(): void;
}
/** Calls `onSizes` with the nodes whose measured size differs from `known()`. */
export declare function createSizeObserver(known: () => SizeMap, onSizes: (sizes: Record<string, {
  width: number;
  height: number;
}>) => void): SizeObserver | null;
//#endregion