//#region src/core/search.d.ts
/** A searchable field of an item. `weight` scales its score (a title outranks a body). */
export interface SearchField<T> {
  readonly key: string;
  readonly get: (item: T) => string | readonly string[] | undefined;
  /** Default 1. */
  readonly weight?: number;
}
/** A ranked item. `score` is 0 for every item when the query is empty. */
export interface SearchHit<T> {
  readonly item: T;
  readonly score: number;
  /** Keys of the fields any term matched, best first; empty for an empty query. */
  readonly fields: readonly string[];
}
/** How well one term matched one value. Exact word > word prefix > anywhere. */
export declare const MATCH_SCORE: {
  readonly exactWord: 4;
  readonly wordPrefix: 3;
  readonly substring: 1;
  readonly startBonus: 1;
};
/**
 * Scores one folded query term against one folded field value; 0 means no match. The ranking
 * adapter: pass your own (fuzzy, typo-tolerant, language-aware) through `RankOptions.score`.
 */
export type TermScorer = (value: string, term: string) => number;
/** The default scorer: exact word > word prefix > anywhere, plus a bonus at the start of the value. */
export declare const defaultTermScorer: TermScorer;
/** Options for ranking hits against a query. */
export interface RankOptions {
  /** Replaces the default scorer (`defaultTermScorer`). */
  readonly score?: TermScorer;
}
/**
 * Ranks `items` against `query`. Every term must match some field (AND), so
 * adding a word narrows the list. Ties keep input order. An empty query keeps
 * every item in input order with score 0.
 */
export declare function rank<T>(items: readonly T[], query: string, fields: readonly SearchField<T>[], options?: RankOptions): readonly SearchHit<T>[];
/**
 * Where a search box gets its hits for a query: the data-source adapter. Return hits directly (an
 * in-memory list) or a promise (a server, a worker, a vendor index). `signal` aborts when the query
 * changes before the answer arrives, so a fetch can pass it straight through.
 */
export type SearchSource<T> = (query: string, signal: AbortSignal) => readonly SearchHit<T>[] | PromiseLike<readonly SearchHit<T>[]>;
/** The default source: `rank` over an in-memory list. */
export declare function localSearch<T>(items: readonly T[], fields: readonly SearchField<T>[], options?: RankOptions): (query: string) => readonly SearchHit<T>[];
/** Wraps items a server already ranked as hits (score by position, best first), for a custom `SearchSource`. */
export declare function toHits<T>(items: readonly T[], fields?: readonly string[]): readonly SearchHit<T>[];
/** A facet: a dimension items can be filtered on. `get` may return several values (tags). */
export interface FacetDef<T> {
  readonly id: string;
  readonly label: string;
  readonly get: (item: T) => string | readonly string[] | undefined;
  /** Value order in the panel: by count (default), by label, or a fixed list (unknown values go last). */
  readonly order?: "count" | "label" | readonly string[];
}
/** Selected values per facet id. Within a facet values are OR; across facets AND. */
export type FacetSelection = Readonly<Record<string, readonly string[]>>;
/** One value of a facet: how many hits have it and whether it is selected. */
export interface FacetValueCount {
  readonly value: string;
  readonly count: number;
  readonly selected: boolean;
}
/** A facet with its value counts, as a facet panel renders it. */
export interface FacetResult {
  readonly id: string;
  readonly label: string;
  readonly values: readonly FacetValueCount[];
}
/** The items that pass every facet selection, optionally ignoring one facet (for its own counts). */
export declare function applyFacets<T>(items: readonly T[], facets: readonly FacetDef<T>[], selection: FacetSelection, ignore?: string): readonly T[];
/**
 * Disjunctive facet counts: each facet is counted over the items that pass the
 * OTHER facets' selections. Selected values always appear, even at count 0.
 */
export declare function facetCounts<T>(items: readonly T[], facets: readonly FacetDef<T>[], selection: FacetSelection): readonly FacetResult[];
/** Toggles one value in a selection, dropping the facet key when it empties. */
export declare function toggleFacet(selection: FacetSelection, facetId: string, value: string): FacetSelection;
/** Number of selected values across every facet (for a "Filters (3)" label). */
export declare function selectionSize(selection: FacetSelection): number;
/** A sort choice. Without `compare` it means relevance (the ranked order). */
export interface SortOption<T> {
  readonly id: string;
  readonly label: string;
  readonly compare?: (a: T, b: T) => number;
}
/** Sorts hits by an option; relevance (no `compare`) keeps the ranked order. Stable. */
export declare function sortHits<T>(hits: readonly SearchHit<T>[], option: SortOption<T> | undefined): readonly SearchHit<T>[];
/** One group of hits made by `groupHits`, cut to its limit. */
export interface HitGroup<T> {
  readonly id: string;
  readonly hits: readonly SearchHit<T>[];
  /** Hits in the group before `limit` cut it. */
  readonly total: number;
}
/**
 * Groups hits by `groupOf`, groups ordered by `order` (unknown groups after, by
 * their best hit) and each cut to `limit`. Hits keep their ranked order inside a group.
 */
export declare function groupHits<T>(hits: readonly SearchHit<T>[], groupOf: (item: T) => string, options?: {
  readonly limit?: number;
  readonly order?: readonly string[];
}): readonly HitGroup<T>[];
/** One page of items made by `paginate`, with the counts a pager shows. */
export interface Page<T> {
  readonly items: readonly T[];
  /** 1-based, clamped into `[1, pageCount]`. */
  readonly page: number;
  readonly pageCount: number;
  readonly pageSize: number;
  readonly total: number;
  /** 1-based index of the first item shown; 0 when empty. */
  readonly from: number;
  /** 1-based index of the last item shown; 0 when empty. */
  readonly to: number;
}
/** Slices one page. An out-of-range page clamps to the nearest real one, so a shrinking list never shows an empty page. */
export declare function paginate<T>(list: readonly T[], page: number, pageSize: number): Page<T>;
/** A page-number strip entry: a page, or a gap. */
export type PageToken = number | "gap";
/**
 * Page numbers to show: first, last, and `siblings` either side of the
 * current page, with "gap" where pages are skipped. A gap never hides just
 * one page (it shows the page instead), so the strip stays the same width.
 */
export declare function pageWindow(page: number, pageCount: number, siblings?: number): readonly PageToken[];
/** What the user asked for: the query text, facet selection, sort id and page. */
export interface SearchRequest {
  readonly query: string;
  readonly selection?: FacetSelection;
  readonly sort?: string;
  readonly page?: number;
  readonly pageSize?: number;
}
/** What can be searched: the text fields, facets and sort options of a collection. */
export interface SearchSetup<T> {
  readonly fields: readonly SearchField<T>[];
  readonly facets?: readonly FacetDef<T>[];
  readonly sorts?: readonly SortOption<T>[];
  /** Ranking options (a custom term scorer). */
  readonly rank?: RankOptions;
}
/** The result of `runSearch`: the current page, the facet counts and every matching hit. */
export interface SearchResponse<T> {
  readonly page: Page<SearchHit<T>>;
  readonly facets: readonly FacetResult[];
  /** Every hit after facets and sort, before paging (for grouping or export). */
  readonly hits: readonly SearchHit<T>[];
}
/** rank → facets → sort → paginate in one call, the shape a results page renders. */
export declare function runSearch<T>(items: readonly T[], request: SearchRequest, setup: SearchSetup<T>): SearchResponse<T>;
//#endregion