import { ClassNameHighlighter, HighlightToken, Highlighter as Highlighter$1 } from "../core/adapters.js";
import "../core/index.js";
import { HighlightedLines, Highlighter } from "@kitora/display/core";
import { ReactNode } from "react";
import { HighlighterProvider, useHighlighter } from "@kitora/display/react";
//#region src/ui/highlight.d.ts
/**
 * The token palette for highlight.js class names (the code editor's CodeMirror tags, the rich-text code block, and any
 * `ClassNameHighlighter`), as descendant selectors on a code container. Each class reads the same design-language
 * variable as its token kind in the display kit's `TOKEN_CLASS` (`--dk-code-<kind>`, the theme kit's `code` slot) with
 * the same fallbacks, so the code editor, a read-only block and every other code display look alike in every language.
 */
export declare const CODE_TOKEN_CLASS: string;
/** The look of every code surface: mono 12px on a muted panel. */
export declare const CODE_SURFACE_CLASS = "rounded-md border border-border bg-muted/50 font-mono text-[12px] leading-[1.6]";
/** Tokens as React spans. No HTML strings involved. */
export declare function renderHighlightTokens(tokens: readonly HighlightToken[]): ReactNode;
/** An original function highlighter as the seam's `Highlighter` (for a `HighlighterProvider`, or any kit's code display). */
export declare function classNameHighlighter(highlighter: ClassNameHighlighter): Highlighter;
/**
 * Highlighted tokens for `code` (plain text for an unknown language), as React nodes, outside a component's hooks:
 * `highlighter`'s answer when it has one now, else its fallback (default the built-in highlighter). Inside React,
 * `HighlightedCode` also re-renders exact when a lazy engine's grammar arrives.
 */
export declare function highlightTokens(code: string, language: string | null | undefined, highlighter?: Highlighter$1): ReactNode;
export interface HighlightedCodeProps {
  /** The source text to highlight. */
  readonly code: string;
  /** A kit language id or fence name (`ts`, `json`, `sh`). */
  readonly language?: string | null;
  /** The engine; default the one in scope (`HighlighterProvider` / `DisplayProvider`), else the built-in highlighter. */
  readonly highlighter?: Highlighter$1;
  /** Finished lines from a server render or a build step (`highlightExact`): drawn as they are, no highlighter asked. Wins over `highlighter`. */
  readonly tokens?: HighlightedLines;
  /** Extra classes for the code block. */
  readonly className?: string;
}
/** A read-only highlighted code block. */
export declare function HighlightedCode({ code, language, highlighter, tokens, className }: HighlightedCodeProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { HighlighterProvider, useHighlighter };