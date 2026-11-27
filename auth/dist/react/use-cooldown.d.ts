//#region src/react/use-cooldown.d.ts
/** A running resend cooldown, from {@link useCooldown}. */
export interface Cooldown {
  /** Seconds left, 0 when ready. */
  readonly remaining: number;
  readonly active: boolean;
  readonly start: (seconds: number) => void;
}
/** A resend cooldown that ticks once a second while running; `initial` seconds start it already running. */
export declare function useCooldown(initial?: number): Cooldown;
/** A clock that re-renders every `intervalMs` (relative times in lists). */
export declare function useNow(intervalMs?: number): number;
//#endregion