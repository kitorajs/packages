//#region src/core/text.d.ts
/** One run of text: `match` is true for the parts a query term hit. */
export interface TextSegment {
  readonly text: string;
  readonly match: boolean;
}
/** A half-open `[start, end)` character range in the original string. */
export interface MatchRange {
  readonly start: number;
  readonly end: number;
}
/**
 * Lower-cases and strips combining accents one source character at a time, so
 * the folded string has the SAME length as the input and indexes line up.
 * (Characters whose fold changes length, e.g. "ß" → "ss", keep their original form.)
 */
export declare function fold(text: string): string;
/**
 * Splits a query into folded, non-empty terms ("  Big  Café " → ["big", "cafe"]). The kit's own
 * matcher (`createSearch`) still uses it internally.
 *
 * @deprecated Use `queryTerms` from `@kitora/ui/highlight` (same name and result; it also folds
 * characters whose lower case changes length).
 */
export declare function queryTerms(query: string): readonly string[];
/**
 * Every range in `text` hit by any term, sorted and merged so overlapping hits become one range.
 *
 * @deprecated Use `queryRanges(text, terms)` from `@kitora/ui/highlight`: same `{ start, end }`
 * ranges into the original text, and it accepts the raw query string as well as split terms.
 */
export declare function matchRanges(text: string, terms: readonly string[]): readonly MatchRange[];
/**
 * Cuts `text` into matched and unmatched segments for a query; no query gives one unmatched segment.
 *
 * @deprecated Render ui `<Highlight text={text} query={query} />` from `@kitora/ui/highlight`, or
 * cut the segments yourself with `splitRanges(text, queryRanges(text, query))` from the same module.
 */
export declare function highlight(text: string, query: string | readonly string[]): readonly TextSegment[];
//#endregion