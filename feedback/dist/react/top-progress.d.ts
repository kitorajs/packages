import { TopProgressState, TopProgressStore } from "../core/top-progress.js";
import "../core/index.js";
//#region src/react/top-progress.d.ts
/** The store's current state, re-rendering on every change. */
export declare function useTopProgress(store: TopProgressStore): TopProgressState;
/** ms a load must last before the bar shows: a fast navigation never flashes it. */
export declare const TOP_PROGRESS_DELAY_MS = 150;
/**
 * Drives `store` from a boolean: `true` starts it after `delay` ms (unless it turns false first, then nothing shows), `false` completes
 * it. `undefined` leaves the store alone (it is driven by `start` / `done` calls instead).
 */
export declare function useTopProgressLoading(store: TopProgressStore, loading: boolean | undefined, delay?: number): void;
/** Whether the user asked for reduced motion; false on the server and where `matchMedia` is missing. */
export declare function usePrefersReducedMotion(): boolean;
//#endregion