import { ScrollMetrics } from "../dom/scroll-metrics.js";
//#region src/react/useScrollMetrics.d.ts
/** Reads `element`'s scrollTop and clientHeight on scroll and on resize; `enabled: false` stops listening. */
export declare function useScrollMetrics(element: HTMLElement | null, enabled?: boolean): ScrollMetrics;
//#endregion