//#region src/ui/recents.d.ts
/** Where recent command ids live, most recent first. */
export interface RecentStore {
  list(): readonly string[];
  /** Moves `id` to the front, keeping at most `limit` ids. */
  push(id: string): void;
  subscribe(listener: () => void): () => void;
}
/** How many recent ids a store keeps by default. */
export declare const DEFAULT_RECENT_LIMIT = 8;
/** Recent ids in memory (the default). */
export declare function memoryRecentStore(limit?: number): RecentStore;
/** Recent ids in `localStorage` under `key` (opt-in). A storage that throws (private mode) degrades to memory. */
export declare function localStorageRecentStore(key: string, limit?: number): RecentStore;
//#endregion