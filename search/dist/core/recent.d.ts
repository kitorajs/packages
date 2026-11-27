//#region src/core/recent.d.ts
/** Default number of recent searches kept. */
export declare const RECENT_LIMIT = 8;
/**
 * Puts `query` first, dropping an earlier copy (case-insensitive) and
 * trimming to `limit`. Blank queries leave the list unchanged.
 */
export declare function pushRecent(list: readonly string[], query: string, limit?: number): readonly string[];
/** Where recent searches persist. Both calls must not throw. */
export interface RecentStore {
  readonly read: () => readonly string[];
  readonly write: (list: readonly string[]) => void;
}
/** A store that lives only as long as the page. */
export declare function memoryRecentStore(initial?: readonly string[]): RecentStore;
//#endregion