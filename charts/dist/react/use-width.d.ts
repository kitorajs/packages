import { RefObject } from "react";
//#region src/react/use-width.d.ts
/**
 * Tracks an element's content width with a ResizeObserver. Starts at `fallback` so server render and
 * the first client paint lay out at a sensible size before the real width arrives.
 */
export declare function useWidth<E extends HTMLElement>(fallback?: number): [RefObject<E | null>, number];
//#endregion