//#region src/react/clock.d.ts
/** Options for `useRelativeClock`: a fixed reference instant and whether to tick from the real clock. */
export interface UseRelativeClockOptions {
  /** A fixed reference instant, so the first render can already show relative text (and match between server and browser). */
  readonly now?: Date | number | undefined;
  /** Tick from the real clock after mount. Default: true without `now`, false with it. */
  readonly live?: boolean | undefined;
}
/**
 * The "now" a relative time of `target` (epoch ms; `null` = nothing to track) is measured
 * against: `options.now` (or `null` when there is none) until mounted, then, when live, the wall
 * clock, re-read every second under a minute away, every minute under an hour, hourly beyond.
 * `null` means "no reference yet": draw the absolute form.
 */
export declare function useRelativeClock(target: number | null, options?: UseRelativeClockOptions): number | null;
//#endregion