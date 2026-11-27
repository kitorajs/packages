//#region src/core/text-edits.d.ts
/** A textarea's text and selection (`start` ≤ `end`, both UTF-16 offsets). */
export interface TextState {
  /** The full text. */
  readonly value: string;
  /** Selection start, as a UTF-16 offset into `value`. */
  readonly start: number;
  /** Selection end, as a UTF-16 offset into `value`; equals `start` for a caret. */
  readonly end: number;
}
/**
 * Wraps the selection in `before`/`after` (bold: `**`), or unwraps it when it is already wrapped,
 * inside or just outside the selection. An empty selection inserts the pair with the caret between.
 */
export declare function toggleWrap(state: TextState, before: string, after?: string): TextState;
/**
 * Toggles a block prefix (`"## "`, `"> "`, `"- "`, `"1. "`, `"- [ ] "`) on every line the
 * selection touches. If every line already has it, it is removed; otherwise any other block
 * prefix is replaced. `"1. "` numbers the lines in order.
 */
export declare function toggleLinePrefix(state: TextState, prefix: string): TextState;
/**
 * What Enter does at the caret inside a list item: continue the list (next number, an unchecked
 * box), or, on an empty item, end the list by clearing the marker. `null` means "not in a list,
 * let the textarea insert a plain newline".
 */
export declare function continueList(state: TextState): TextState | null;
/** The indent Tab adds to a line (two spaces: nested markdown lists need two or more). */
export declare const INDENT = "  ";
/** Indents (or, with `outdent`, unindents) every line the selection touches. */
export declare function indentLines(state: TextState, outdent?: boolean): TextState;
/** Inserts `text` over the selection, caret after it. */
export declare function insertText(state: TextState, text: string): TextState;
/** Counts for a status bar: words, characters, and minutes to read at 230 words a minute. */
export declare function textStats(text: string): {
  readonly words: number;
  readonly characters: number;
  readonly readingMinutes: number;
};
//#endregion