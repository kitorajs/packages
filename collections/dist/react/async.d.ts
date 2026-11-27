//#region src/react/async.d.ts
/** Where an async load is. */
export declare const LOAD_STATUSES: readonly ["idle", "loading", "ready", "error"];
/** Where an async load is: `idle`, `loading`, `ready` or `error`. */
export type LoadStatus = (typeof LOAD_STATUSES)[number];
/** Fetches the items for a query; reject (or throw) to show the error row. */
export type ItemLoader<T> = (query: string, signal: AbortSignal) => Promise<readonly T[]>;
/** What `useAsyncItems` returns: the loaded items and the load's state. */
export interface AsyncItems<T> {
  /** The items of the last successful load. */
  readonly items: readonly T[];
  /** Where the current load is. */
  readonly status: LoadStatus;
  /** The last load's error message, or null. */
  readonly error: string | null;
  /** Runs the current query's load again (the error row's Retry). */
  readonly retry: () => void;
}
/** Default wait after the last keystroke before loading (ms). */
export declare const DEFAULT_LOAD_DEBOUNCE_MS = 200;
/** Loads `query` through `loader` while `enabled`; see the file header. */
export declare function useAsyncItems<T>(loader: ItemLoader<T> | undefined, query: string, enabled: boolean, debounceMs?: number): AsyncItems<T>;
//#endregion