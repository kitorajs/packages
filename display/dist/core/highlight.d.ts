import { CodeLanguage } from "./languages.js";
//#region src/core/highlight.d.ts
/** What a token is; the ui maps each kind to a colour token. `plain` is uncoloured text. */
export declare const TOKEN_KINDS: readonly ["plain", "comment", "keyword", "string", "number", "function", "type", "tag", "attr", "property", "operator", "punctuation", "variable", "inserted", "deleted"];
/** What a token is: one of `TOKEN_KINDS`. */
export type TokenKind = (typeof TOKEN_KINDS)[number];
/** One highlighted run of text on a line: its kind and its text. */
export interface Token {
  /** What the text is; the renderer picks its colour from this. */
  readonly kind: TokenKind;
  /** The source text of the run, exactly as in the code. */
  readonly text: string;
  /**
   * A class from an engine's own vocabulary (a highlight.js `hljs-keyword`, a Prism class). When set, a renderer paints the
   * token with it instead of the kind's colour; the kit's engines leave it unset, so the design language's colours apply.
   */
  readonly className?: string;
}
/** One rendered line: its tokens in order (an empty line is an empty array). */
export type TokenLine = readonly Token[];
/** Tokenises `code` as one stream (so block comments and template strings may span lines). */
export declare function tokenize(code: string, language: CodeLanguage): readonly Token[];
/** Splits a token stream at newlines into per-line token arrays (a token spanning lines is cut, its kind kept on each piece). */
export declare function splitLines(tokens: readonly Token[]): TokenLine[];
/** `code` highlighted as `language`, one token array per line. A trailing newline does not add an empty last line. */
export declare function highlightLines(code: string, language: CodeLanguage): TokenLine[];
/**
 * A token in transport form: a plain run is its text alone, any other kind is `[kind index in TOKEN_KINDS, text]`, and
 * a token with an engine class adds it as a third item. About half the size of `Token` objects in JSON.
 */
export type PackedToken = string | readonly [kind: number, text: string] | readonly [kind: number, text: string, className: string];
/** Highlighted lines in transport form (what a server or build step sends a page; `unpackTokenLines` reads it back). */
export type PackedTokenLines = readonly (readonly PackedToken[])[];
/** Lines in transport form, for JSON: a server render's props, a build step's output. */
export declare function packTokenLines(lines: readonly TokenLine[]): PackedTokenLines;
/** Reads lines back from transport form; an unknown kind index reads as plain text. */
export declare function unpackTokenLines(packed: PackedTokenLines): TokenLine[];
//#endregion