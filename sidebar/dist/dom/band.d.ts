import { Band } from "../core/vocabulary.js";
//#region src/dom/band.d.ts
/** Viewport widths (px) where each band starts. */
export interface BandBreakpoints {
  readonly tablet: number;
  readonly desktop: number;
}
/** Tailwind's `md` (768) and `lg` (1024) widths, used when no breakpoints are passed. */
export declare const DEFAULT_BREAKPOINTS: BandBreakpoints;
/** The band for a viewport `width`. */
export declare function bandFor(width: number, breakpoints?: BandBreakpoints): Band;
/** Calls `onChange` with the band now and whenever it changes; returns the stop function. No-op without `matchMedia`. */
export declare function watchBand(onChange: (band: Band) => void, breakpoints?: BandBreakpoints, win?: Window | null): () => void;
/** True when the user asked for reduced motion (the width transition turns off, S22). */
export declare function prefersReducedMotion(win?: Window | null): boolean;
//#endregion