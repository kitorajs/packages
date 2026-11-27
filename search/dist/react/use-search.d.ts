import { FacetSelection, SearchResponse, SearchSetup } from "../core/search.js";
//#region src/react/use-search.d.ts
export interface SearchState {
  /** The search text. */
  readonly query: string;
  /** The selected values per facet. */
  readonly selection: FacetSelection;
  /** The id of the active sort option. */
  readonly sort: string;
  /** The 1-based page shown. */
  readonly page: number;
  /** How many hits a page shows. */
  readonly pageSize: number;
}
/** The state `useSearch` starts from: no query or filters, relevance sort, page 1 of 10. */
export declare const DEFAULT_SEARCH_STATE: SearchState;
/** What `useSearch` returns: the state, the search response and the setters that change it. */
export interface SearchController<T> {
  readonly state: SearchState;
  readonly response: SearchResponse<T>;
  readonly setQuery: (query: string) => void;
  readonly toggle: (facetId: string, value: string) => void;
  readonly setSelection: (selection: FacetSelection) => void;
  readonly clearFilters: () => void;
  readonly setSort: (sort: string) => void;
  readonly setPage: (page: number) => void;
  readonly setPageSize: (size: number) => void;
}
/** Own the results-page state (a router's search params, a store): pass `state` and take every change from `onStateChange`. */
export interface SearchStateControl {
  readonly state?: SearchState;
  readonly onStateChange?: (state: SearchState) => void;
}
/**
 * Holds results-page state and runs `runSearch` over `items` whenever it changes. Keep `setup`
 * stable (module scope or useMemo). Uncontrolled by default (starting from `initial`); pass
 * `control.state` to keep the state yourself, e.g. in the URL.
 */
export declare function useSearch<T>(items: readonly T[], setup: SearchSetup<T>, initial?: Partial<SearchState>, control?: SearchStateControl): SearchController<T>;
//#endregion