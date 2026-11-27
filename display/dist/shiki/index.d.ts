import { CodeLanguage } from "../core/languages.js";
import { HighlightedLines, Highlighter } from "../core/adapters.js";
import { KINDS_THEME_NAME, SCOPE_KINDS, kindOfColor, kindsTheme } from "./kinds.js";
//#region src/shiki/index.d.ts
/** A grammar module, as `import("shiki/langs/sql.mjs")` resolves: its default export is the grammar (or several). */
export interface ShikiGrammarModule {
  readonly default: unknown;
}
/** A grammar: the name Shiki registers it under and how to load it (a dynamic import, so a bundler splits it). */
export interface ShikiGrammar {
  readonly name: string;
  readonly load: () => Promise<ShikiGrammarModule>;
}
/** A Shiki regex engine (`createJavaScriptRegexEngine()` from `shiki/engine/javascript`, or the Oniguruma one). */
export interface ShikiRegexEngine {
  readonly createScanner: (...args: never[]) => unknown;
  readonly createString: (...args: never[]) => unknown;
}
/** Shiki's own grammar for each kit language (plain text has none), one chunk each. */
export declare const SHIKI_GRAMMARS: { readonly [L in CodeLanguage]: ShikiGrammar | null; };
/** Options for `shikiHighlighter`: grammars to replace, the regex engine, and what to show while loading. */
export interface ShikiHighlighterOptions {
  /** Replace or add grammars per kit language (a grammar of your own, or a smaller build); the rest stay Shiki's. */
  readonly grammars?: { readonly [L in CodeLanguage]?: ShikiGrammar | null; };
  /** The regex engine; default Shiki's JavaScript engine in forgiving mode (no WASM). Pass the Oniguruma engine for full grammar fidelity. */
  readonly engine?: () => Promise<ShikiRegexEngine>;
  /** What a block shows until its grammar has loaded (and on the server); default the built-in highlighter. */
  readonly fallback?: (code: string, language: CodeLanguage) => HighlightedLines;
}
/** The seam's `Highlighter`, plus loading by hand (warm a language before it is shown, or before a server render). */
export interface ShikiHighlighter extends Highlighter {
  /** Loads Shiki and these languages' grammars; resolves when `highlight` answers them at once. */
  readonly load: (...languages: readonly CodeLanguage[]) => Promise<void>;
  /** Whether `highlight` answers `language` at once (its grammar is loaded, or it has none). */
  readonly ready: (language: CodeLanguage) => boolean;
}
/**
 * Shiki behind the seam. Each call makes its own Shiki instance (created on first use, shared by every block that uses
 * this highlighter), so make one per app, not per render.
 */
export declare function shikiHighlighter(options?: ShikiHighlighterOptions): ShikiHighlighter;
//#endregion
export { KINDS_THEME_NAME, SCOPE_KINDS, kindOfColor, kindsTheme };