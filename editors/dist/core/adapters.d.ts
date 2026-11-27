import { CodeLanguage as CodeLanguage$1 } from "./language.js";
import { Highlighter } from "@kitora/display/core";
//#region src/core/adapters.d.ts
/** The href to store for what the user typed or what a document contains, or `null` when it must not become a link. */
export type LinkPolicy = (input: string) => string | null;
/** One run of highlighted text: the text and the token class to paint it with (`null` = plain). */
export interface HighlightToken {
  readonly text: string;
  /** Space-separated class names (the kit's palette reads highlight.js names such as `hljs-keyword`). */
  readonly className: string | null;
}
/**
 * The editors kit's original highlighter shape: code in, one flat run of class-named tokens out, whose concatenated
 * `text` equals `code`. The language is a kit language id (`plaintext` when unknown). Still accepted wherever a
 * highlighter is (`HighlightedCode highlighter`, `highlightTokens`); `classNameHighlighter` turns one into the seam's
 * `Highlighter` for a `HighlighterProvider`.
 */
export type ClassNameHighlighter = (code: string, language: CodeLanguage$1) => readonly HighlightToken[];
/**
 * A highlighter the editors accept: Kitora's one highlighting seam (`Highlighter` from `@kitora/display/core`,
 * which a `HighlighterProvider` sets for every kit) or the original function shape.
 */
type Highlighter$1 = Highlighter | ClassNameHighlighter;
/** Formats a document; answer the new text (or the same text when nothing changes). */
export type CodeFormatter = (code: string, language: CodeLanguage$1) => string | Promise<string>;
/** The default formatter: pretty-prints valid JSON, leaves everything else alone. */
export declare const defaultFormatter: CodeFormatter;
/** The plain highlighter: the whole document as one uncoloured token. */
export declare const plainHighlighter: ClassNameHighlighter;
//#endregion
export { Highlighter$1 as Highlighter };