import { RecentStore } from "../core/recent.js";
//#region src/react/recent.d.ts
/** What `useRecentSearches` returns: the list, newest first, and its add / remove / clear actions. */
export interface RecentSearches {
  readonly recent: readonly string[];
  readonly add: (query: string) => void;
  readonly remove: (query: string) => void;
  readonly clear: () => void;
}
/** Recent searches with add / remove / clear. Pass `storageKey` to persist in localStorage, or your own `store`. */
export declare function useRecentSearches(options?: {
  readonly storageKey?: string;
  readonly store?: RecentStore;
  readonly limit?: number;
  readonly initial?: readonly string[];
}): RecentSearches;
//#endregion