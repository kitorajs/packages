import { CodeLanguage } from "../core/languages.js";
import { HighlightedLines, Highlighter } from "../core/adapters.js";
//#region src/react/highlight.d.ts
export interface HighlightState {
  /** The highlighted lines: one token array per line. */
  readonly lines: HighlightedLines;
  /** True once the lines are the engine's own answer, false while the fallback is drawn. */
  readonly exact: boolean;
}
/**
 * `code` highlighted as `language` by `highlighter` (default the one in scope: `DisplayProvider` / `HighlighterProvider`,
 * else the built-in highlighter). Draws the fallback while the engine is pending and re-renders with the exact lines.
 */
export declare function useHighlight(code: string, language: CodeLanguage, highlighter?: Highlighter): HighlightState;
//#endregion