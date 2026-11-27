import { NavItem, NavSection } from "./model.js";
//#region src/core/filter.d.ts
/** A matched span of a label, `[start, end)` in UTF-16 units. */
export interface MatchRange {
  readonly start: number;
  readonly end: number;
}
/** The filtered nav plus what the rows need to draw it. */
export interface NavFilterResult<T> {
  readonly sections: readonly NavSection<T>[];
  /** Item ids whose label matched the query, with the matched spans. */
  readonly ranges: ReadonlyMap<string, readonly MatchRange[]>;
  /** Ancestors opened so matches show (overrides the user's expanded state while filtering). */
  readonly open: ReadonlySet<string>;
  /** Number of items that matched. */
  readonly count: number;
}
/**
 * The spans of `label` matched by `query`: a contiguous substring match first;
 * otherwise each whitespace-separated word of the query must match somewhere.
 * Null when the label does not match.
 */
export declare function matchLabel(label: string, query: string): readonly MatchRange[] | null;
/** What to filter by: a text query, an item predicate, or both (an item must pass both). */
export interface NavFilter<T> {
  readonly query?: string;
  readonly predicate?: (item: NavItem<T>) => boolean;
}
/** True when the filter keeps everything (no query text and no predicate). */
export declare function isEmptyFilter<T>(filter: NavFilter<T>): boolean;
/** The nav filtered by `filter`; see the file header. With an empty filter the nav comes back unchanged. */
export declare function filterNav<T>(sections: readonly NavSection<T>[], filter: NavFilter<T>): NavFilterResult<T>;
//#endregion