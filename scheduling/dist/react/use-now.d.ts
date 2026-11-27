//#region src/react/use-now.d.ts
/**
 * The current wall time in `timeZone`, refreshed every minute (for the now line and "today"). Pass `fixed` to freeze it
 * (tests, screenshots). The clock is the one in effect: a HydrationDefaultsProvider's "now" in the server render and the
 * hydration pass, the host's after.
 */
export declare function useNow(timeZone: string, fixed?: Date): Date;
//#endregion