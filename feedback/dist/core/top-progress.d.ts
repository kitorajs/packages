//#region src/core/top-progress.d.ts
/** The bar's phase: `idle` (not shown), `loading`, or `done` (full, fading out). */
export type TopProgressPhase = "idle" | "loading" | "done";
export interface TopProgressState {
  /** 0 to 100. */
  readonly value: number;
  /** Whether the bar is idle, loading or done. */
  readonly phase: TopProgressPhase;
}
/** The clock the store runs on; inject a fake in tests. */
export interface TopProgressTimer {
  readonly setTimeout: (run: () => void, ms: number) => unknown;
  readonly clearTimeout: (handle: unknown) => void;
}
/** How a top progress bar from {@link createTopProgress} starts, trickles and fades, and the clock it runs on. */
export interface TopProgressOptions {
  /** Where `start()` puts the bar; at 0 it starts at the first trickle step, or at `START_VALUE` without trickle. @default 0 */
  readonly initial?: number;
  /** Creep forward on its own while loading. @default true */
  readonly trickle?: boolean;
  /** ms between trickle steps. @default 500 */
  readonly stepInterval?: number;
  /** ms the full bar stays after `done()` before it is idle: the fill to 100 (300 ms) and the fade (from 150 ms, 300 ms long) fit in it. @default 500 */
  readonly fadeMs?: number;
  readonly timer?: TopProgressTimer;
}
/** A top progress bar from {@link createTopProgress}: start, move and finish it, and read its state. */
export interface TopProgressStore {
  readonly start: () => void;
  readonly set: (value: number) => void;
  readonly increment: (by?: number) => void;
  readonly decrement: (by?: number) => void;
  readonly done: () => void;
  readonly reset: () => void;
  readonly subscribe: (listener: () => void) => () => void;
  readonly getState: () => TopProgressState;
}
/** Trickling slows toward this value and the bar only passes it in small steps. */
export declare const TRICKLE_CEILING = 90;
/** The highest value while loading: only `done()` or `set(100)` fills the bar. */
export declare const MAX_LOADING_VALUE = 99;
/** Where the bar starts when nothing else says, so it is visible at once. */
export declare const START_VALUE = 8;
/** The next trickle value: a tenth of the way to the ceiling, at least `MIN_TRICKLE_STEP`, never past `MAX_LOADING_VALUE`. */
export declare function trickleStep(value: number): number;
/** A top progress store; `topProgress` is the shared default one. */
export declare function createTopProgress({ initial, trickle, stepInterval, fadeMs, timer }?: TopProgressOptions): TopProgressStore;
/** The shared store: `topProgress.start()` from anywhere shows the `<TopProgress />` that follows it. */
export declare const topProgress: TopProgressStore;
//#endregion