//#region src/core/notation.d.ts
/** What a line can be marked as. */
export declare const LINE_MARKS: readonly ["added", "removed", "highlight", "focus", "error", "warning"];
/** One of {@link LINE_MARKS}. */
export type LineMark = (typeof LINE_MARKS)[number];
/** Code with its notation read out: the code to show and copy, and per line (0-based) its marks and words. */
export interface CodeNotation {
  readonly code: string;
  readonly marks: readonly (readonly LineMark[])[];
  readonly words: readonly (readonly string[])[];
}
/** Reads Shiki-style `[!code …]` comments out of `code`: the code without them, and the marks and words per line. */
export declare function parseCodeNotation(code: string): CodeNotation;
//#endregion