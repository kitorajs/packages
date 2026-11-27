import { CollectionItem, CollectionNode } from "./model.js";
//#region src/core/filter.d.ts
/** Lower case with accents stripped, so "Zürich" matches "zur". */
export declare function normalize(text: string): string;
/** The query split into normalized tokens; empty means "match everything". */
export declare function tokens(query: string): string[];
/** Decides whether an item matches a query. */
export type ItemMatcher<T> = (item: T, query: string) => boolean;
/** Every token appears in the label or in one of the keywords. */
export declare function defaultMatch<T extends CollectionItem<T>>(item: T, query: string): boolean;
/** What `filterNodes` returns: the kept tree, the branches to open, and the match count. */
export interface FilterResult<T> {
  readonly nodes: CollectionNode<T>[];
  /** Branches that hold a match below them: open these so the matches show. */
  readonly expand: Set<string>;
  /** Items that matched themselves (not kept only as an ancestor). */
  readonly matched: number;
}
/**
 * Keeps the items that match and the ancestors of those that do; drops empty
 * sections. An empty query returns the input unchanged.
 */
export declare function filterNodes<T extends CollectionItem<T>>(nodes: readonly CollectionNode<T>[], query: string, match?: ItemMatcher<T>): FilterResult<T>;
/** A piece of a label, marked when it is part of the match. */
export interface HighlightPart {
  readonly text: string;
  readonly match: boolean;
}
/**
 * Splits `label` into matched and unmatched parts for every query token (accent-insensitive).
 *
 * @deprecated Use `queryRanges(label, query)` from `@kitora/ui/highlight` and render the ranges
 * with ui `Highlight` (or cut them with `splitRanges`), so every kit marks matches one way. One
 * difference: an empty `label` gives no parts there instead of one empty unmatched part.
 */
export declare function highlight(label: string, query: string): HighlightPart[];
//#endregion