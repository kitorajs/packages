import * as React from "react";
//#region src/highlight.d.ts
/** A half-open `[start, end)` range of UTF-16 code units in the original text. */
export interface HighlightRange {
  readonly start: number;
  readonly end: number;
}
/** One run of text; `match` is true for the runs a range covers. */
export interface HighlightSegment {
  readonly text: string;
  readonly match: boolean;
}
/** How a query matches: `caseSensitive` compares the text as written (no case or accent folding); `wholeWord` keeps only hits with no letter, digit or underscore on either side. */
export interface HighlightMatchOptions {
  readonly caseSensitive?: boolean;
  readonly wholeWord?: boolean;
}
/** Splits a query into folded, non-empty terms: `"  Big  Café "` → `["big", "cafe"]` (as written with `caseSensitive`). */
export declare function queryTerms(query: string, options?: HighlightMatchOptions): readonly string[];
/**
 * Sorts, clamps to `[0, length]` and merges ranges, so overlapping or touching hits become one
 * mark and empty or inverted ranges disappear. `length` defaults to no upper clamp.
 */
export declare function mergeRanges(ranges: readonly HighlightRange[], length?: number): readonly HighlightRange[];
/** A range a query term hit, with the index of that term in the query (for a colour per term). */
export interface HighlightTermRange extends HighlightRange {
  readonly term: number;
}
/**
 * Every hit of every term, unmerged, each tagged with its term's index (terms in query order: a string's words, or
 * the words of each array entry in turn). Sorted by position. `queryRanges` merges these into marks.
 */
export declare function queryTermRanges(text: string, query: string | readonly string[], options?: HighlightMatchOptions): readonly HighlightTermRange[];
/**
 * Every range of `text` hit by any term of `query` (a string split on whitespace, or terms you
 * already split). Case- and accent-insensitive by default ("cafe" marks "Café"); `options` makes it
 * case-sensitive or whole-word. Ranges point into `text`.
 */
export declare function queryRanges(text: string, query: string | readonly string[], options?: HighlightMatchOptions): readonly HighlightRange[];
/** Ranges from a fuzzy matcher's matched character indices: `[0, 1, 2, 5]` → `[0,3)`, `[5,6)`. */
export declare function indexRanges(indices: readonly number[]): readonly HighlightRange[];
/** Cuts `text` into matched and unmatched runs; no ranges gives one unmatched run (none for ""). */
export declare function splitRanges(text: string, ranges: readonly HighlightRange[]): readonly HighlightSegment[];
/**
 * The default mark: bold, underlined in the primary colour, no background, readable in both themes. Inside a row a design
 * language highlights in its brand colour, it takes the row's ink (`--row-ink`, `--row-tint`; unset elsewhere and on Kitora).
 */
export declare const HIGHLIGHT_MARK_CLASS = "rounded-[2px] bg-transparent font-semibold text-[color:var(--row-ink,var(--foreground))] underline decoration-[color:var(--row-ink,color-mix(in_oklab,var(--primary)_60%,transparent))] underline-offset-2";
/** The tinted mark: an amber wash behind the run, text colour unchanged (search results, long prose). */
export declare const HIGHLIGHT_TINT_CLASS = "rounded-[2px] bg-[color:var(--row-tint,color-mix(in_oklab,var(--color-amber-200)_70%,transparent))] px-px text-inherit dark:bg-[color:var(--row-tint,color-mix(in_oklab,var(--color-amber-400)_25%,transparent))] dark:text-[color:var(--row-ink,var(--color-amber-100))]";
/**
 * The base look of each `<mark>`, before `markClassName`: `underline` ({@link HIGHLIGHT_MARK_CLASS},
 * the default, for option lists and palettes), `tint` ({@link HIGHLIGHT_TINT_CLASS}, for result
 * snippets), or `none` (only `markClassName`, for a kit that themes marks with its own tokens).
 */
export declare const HIGHLIGHT_VARIANT_CLASS: {
  readonly underline: "rounded-[2px] bg-transparent font-semibold text-[color:var(--row-ink,var(--foreground))] underline decoration-[color:var(--row-ink,color-mix(in_oklab,var(--primary)_60%,transparent))] underline-offset-2";
  readonly tint: "rounded-[2px] bg-[color:var(--row-tint,color-mix(in_oklab,var(--color-amber-200)_70%,transparent))] px-px text-inherit dark:bg-[color:var(--row-tint,color-mix(in_oklab,var(--color-amber-400)_25%,transparent))] dark:text-[color:var(--row-ink,var(--color-amber-100))]";
  readonly none: "";
};
/** A `Highlight` mark's base look. */
export type HighlightVariant = keyof typeof HIGHLIGHT_VARIANT_CLASS;
export interface HighlightProps {
  /** The text to show. */
  readonly text: string;
  /**
   * What to mark. Ranges into `text` (from your own matcher), a query string (split on whitespace,
   * case- and accent-insensitive), or matched character indices from a fuzzy matcher. Pass one;
   * nothing (or an empty query) renders the plain text.
   */
  readonly ranges?: readonly HighlightRange[];
  /** A query to mark: split on whitespace (or a list of terms), matched case- and accent-insensitively. */
  readonly query?: string | readonly string[];
  /** The matched character indices from a fuzzy matcher; runs of neighbours merge into one mark. */
  readonly indices?: readonly number[];
  /** Classes on the wrapping `<span>`. */
  readonly className?: string;
  /** Base look of each `<mark>`: an underline, a tint, or none (style it with `markClassName`). @default "underline" */
  readonly variant?: HighlightVariant;
  /** Classes for each `<mark>`, merged after the variant's classes. */
  readonly markClassName?: string;
  /** How `query` matches (case-sensitive, whole words). Ignored for `ranges` and `indices`. */
  readonly matchOptions?: HighlightMatchOptions;
  /**
   * Draws a matched run yourself (a link, a coloured span); the default is a `<mark>`. `index` counts the marks;
   * `term` is the index of the query term that hit it (the first one, where hits of several terms merged), so each
   * term can take its own colour, or `-1` for `ranges` / `indices`.
   */
  readonly renderMatch?: (text: string, index: number, term: number) => React.ReactNode;
}
/** The ranges a `Highlight` marks, from whichever of `ranges` / `query` / `indices` it was given. */
export declare function highlightRanges({ text, ranges, query, indices, matchOptions }: Pick<HighlightProps, 'text' | 'ranges' | 'query' | 'indices' | 'matchOptions'>): readonly HighlightRange[];
/** `text` with the matched runs wrapped in `<mark data-highlight>`. Keys are positional, so equal runs never collide. */
export declare function Highlight({ text, ranges, query, indices, matchOptions, className, variant, markClassName, renderMatch }: HighlightProps): import("react/jsx-runtime").JSX.Element;
//#endregion