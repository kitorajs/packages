import { TokenKind, TokenLine } from "../core/highlight.js";
import { ReactNode } from "react";
//#region src/ui/tokens.d.ts
/**
 * Tailwind classes per token kind, light and dark: the design language's code colours (`--dk-code-<kind>`, the theme kit's `code` slot,
 * and `--dk-code-comment-style`), with Kitora's own colours as the fallbacks, so without a language (or with `kitora`) every code
 * display keeps them. Exported so a host renderer, and the editors' CodeMirror highlighting, colour their tokens the same way.
 */
export declare const TOKEN_CLASS: Readonly<Record<TokenKind, string>>;
/** A highlighted word: a soft amber wash behind the token's own colour. */
export declare const WORD_MARK_CLASS = "rounded-sm bg-amber-300/40 text-inherit dark:bg-amber-400/25";
/**
 * A line's tokens as React nodes: an engine's own class when a token carries one, else the kind's colour (plain text for
 * uncoloured kinds), with `words` marked wherever they appear inside a token.
 */
export declare function renderTokens(tokens: TokenLine, words?: readonly string[]): ReactNode;
//#endregion