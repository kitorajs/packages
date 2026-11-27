//#region src/ui/fuzzy.d.ts
/** A fuzzy match of a query in a text: its score and the matched positions. */
export interface FuzzyMatch {
  /** Higher is better; word starts and runs of consecutive characters score more. */
  readonly score: number;
  /** Matched character positions in the text, ascending. */
  readonly indices: readonly number[];
}
/**
 * Matches `query` against `text`, case-insensitive. Each query character
 * prefers the next word start where it occurs, else the next occurrence.
 * `null` when the text does not contain the query's characters in order.
 */
export declare function fuzzyMatch(query: string, text: string): FuzzyMatch | null;
/**
 * Splits `text` into plain and matched parts for rendering a highlight.
 *
 * @deprecated Pass the fuzzy matcher's indices to ui `<Highlight text={text} indices={indices} />`
 * from `@kitora/ui/highlight`, or cut the parts with `splitRanges(text, indexRanges(indices))`.
 */
export declare function highlightParts(text: string, indices: readonly number[]): {
  readonly text: string;
  readonly match: boolean;
}[];
//#endregion