//#region src/core/diff.d.ts
/** One run of the edit script, in half-open index ranges of the two sequences. */
export interface DiffChange {
  readonly op: DiffOp;
  readonly aStart: number;
  readonly aEnd: number;
  readonly bStart: number;
  readonly bEnd: number;
}
/** What a run does: kept, inserted into b, or deleted from a. */
export type DiffOp = "equal" | "insert" | "delete";
/** The adapter seam: an edit script between two sequences of interned ids (equal ids = equal items). */
export interface DiffAlgorithm {
  readonly name: string;
  diff(a: readonly number[], b: readonly number[]): DiffChange[];
}
/**
 * Myers' cost cap: past this many edits on one sub-problem the bisection gives up and reports the
 * rest as delete + insert. Keeps a diff of two unrelated 100k-line files bounded (~D² work) instead
 * of quadratic in the file size, at the price of a coarser (still correct) script for that region.
 */
export declare const DIFF_MAX_EDIT_COST = 4096;
/** Our default `DiffAlgorithm`: Myers' O(ND) bisection (linear space), prefix/suffix trimmed per sub-problem. */
export declare function createMyersDiff(options?: {
  readonly maxCost?: number;
}): DiffAlgorithm;
/** The shared default instance. */
export declare const myersDiff: DiffAlgorithm;
/** Maps equal strings to equal small integers, shared across both sides of one diff. */
export declare function internSequences(a: readonly string[], b: readonly string[], key?: (s: string) => string): {
  a: number[];
  b: number[];
};
/** Splits text into lines; a single trailing newline does not add an empty last line. */
export declare function splitDiffLines(text: string): string[];
/** Options for {@link diffLines}: the diff algorithm and how lines are compared. */
export interface DiffLinesOptions {
  /** The algorithm; defaults to {@link myersDiff}. */
  readonly algorithm?: DiffAlgorithm;
  /** Normalises a line before comparison (the views still show the original). */
  readonly lineKey?: (line: string) => string;
}
/** Line counts of a diff: lines added, lines removed and change blocks. */
export interface DiffStats {
  readonly added: number;
  readonly removed: number;
  /** Number of change blocks (runs of deletes and/or inserts between equal runs). */
  readonly blocks: number;
}
/** A full line diff: both sides' lines, the edit script, the stats and how long it took. */
export interface DiffLinesResult {
  readonly oldLines: readonly string[];
  readonly newLines: readonly string[];
  readonly changes: readonly DiffChange[];
  readonly stats: DiffStats;
  /** Wall time of interning + diffing, in ms (0 where no clock exists). */
  readonly ms: number;
}
/** Diffs two texts line by line. */
export declare function diffLines(oldText: string | readonly string[], newText: string | readonly string[], options?: DiffLinesOptions): DiffLinesResult;
/** Splits a line into the units a word diff compares. */
export interface DiffTokenizer {
  readonly name: string;
  tokenize(text: string): string[];
}
/** Default tokenizer: runs of word characters, runs of whitespace, and single punctuation marks. */
export declare const wordDiffTokenizer: DiffTokenizer;
/** One run of text on one side of a word diff; `changed` runs are what the views highlight. */
export interface DiffWordSegment {
  readonly text: string;
  readonly changed: boolean;
}
/** The result of {@link diffWords}: each side split into changed and unchanged runs, plus how similar the two lines are. */
export interface DiffWordsResult {
  readonly old: readonly DiffWordSegment[];
  readonly new: readonly DiffWordSegment[];
  /** Share of characters (both sides) that are unchanged, 0..1; a low score means "rewritten line". */
  readonly similarity: number;
}
/** Lines longer than this skip the word diff (cost guard for minified files). */
export declare const DIFF_WORDS_MAX_LINE = 2000;
/** Below this similarity a pair is a rewrite, and highlighting scattered words would be noise. */
export declare const DIFF_WORDS_MIN_SIMILARITY = 0.3;
/** Word-level diff of one old/new line pair. Falls back to "whole line changed" for rewrites and huge lines. */
export declare function diffWords(oldText: string, newText: string, options?: {
  readonly tokenizer?: DiffTokenizer;
  readonly algorithm?: DiffAlgorithm;
}): DiffWordsResult;
/** A rendered line's role: unchanged context, added (new side) or deleted (old side). */
export type DiffLineType = "context" | "add" | "del";
/** One line of either side, with 1-based line numbers and, for a changed pair, the other side's text. */
export interface DiffLine {
  readonly type: DiffLineType;
  readonly oldNo: number | null;
  readonly newNo: number | null;
  readonly text: string;
  /** For a del/add that sits opposite an add/del in the same block: the text it pairs with (word diff input). */
  readonly pair: string | null;
}
/** A hunk header (`@@ -12,7 +12,9 @@`), above each visible run of lines. */
export interface DiffHunkRow {
  readonly kind: "hunk";
  readonly key: string;
  readonly header: string;
  readonly oldStart: number;
  readonly oldCount: number;
  readonly newStart: number;
  readonly newCount: number;
}
/** A collapsed run of unchanged lines; `gapId` is stable across expand/collapse of other gaps. */
export interface DiffGapRow {
  readonly kind: "gap";
  readonly key: string;
  readonly gapId: string;
  /** 1-based first hidden old / new line. */
  readonly oldStart: number;
  readonly newStart: number;
  readonly count: number;
}
/** A unified-layout row that shows one diff line. */
export interface DiffUnifiedLineRow {
  readonly kind: "line";
  readonly key: string;
  readonly line: DiffLine;
}
/** A split-layout row that pairs an old line (left) with a new line (right); a side is `null` when it has no line there. */
export interface DiffSplitPairRow {
  readonly kind: "pair";
  readonly key: string;
  readonly left: DiffLine | null;
  readonly right: DiffLine | null;
}
/** A row of the unified layout: a hunk header, a collapsed gap or one line. */
export type DiffUnifiedRow = DiffHunkRow | DiffGapRow | DiffUnifiedLineRow;
/** A row of the split layout: a hunk header, a collapsed gap or a side-by-side pair. */
export type DiffSplitRow = DiffHunkRow | DiffGapRow | DiffSplitPairRow;
/** A row of either layout, as built by {@link buildDiffRows}. */
export type DiffRow = DiffUnifiedRow | DiffSplitRow;
/** The two layouts. */
export type DiffViewMode = "unified" | "split";
/** Default lines of context kept around each change. */
export declare const DIFF_DEFAULT_CONTEXT = 3;
/** An unchanged run is collapsed only when it would hide at least this many lines (hiding 1 line saves nothing). */
export declare const DIFF_MIN_GAP = 2;
/** Options for {@link buildDiffRows}: the layout, how much context to keep and which gaps are open. */
export interface DiffRowsOptions {
  readonly mode: DiffViewMode;
  /** Context lines kept on each side of a change; defaults to {@link DIFF_DEFAULT_CONTEXT}. `Infinity` shows the whole file. */
  readonly context?: number;
  /** Gap ids the reader expanded, or `"all"`. */
  readonly expanded?: ReadonlySet<string> | "all";
}
/** Builds the rows for one layout: hunk headers, lines (or side-by-side pairs) and collapsed gaps. */
export declare function buildDiffRows(result: DiffLinesResult, options: DiffRowsOptions & {
  readonly mode: "unified";
}): DiffUnifiedRow[];
export declare function buildDiffRows(result: DiffLinesResult, options: DiffRowsOptions & {
  readonly mode: "split";
}): DiffSplitRow[];
export declare function buildDiffRows(result: DiffLinesResult, options: DiffRowsOptions): DiffRow[];
/** Every gap id in a diff (for "expand all" bookkeeping). */
export declare function diffGapIds(rows: readonly DiffRow[]): string[];
/** Renders a classic unified-diff patch text (for copy / download). */
export declare function formatUnifiedPatch(result: DiffLinesResult, options?: {
  readonly oldName?: string;
  readonly newName?: string;
  readonly context?: number;
}): string;
//#endregion