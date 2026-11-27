import { CodeLanguage } from "./languages.js";
import { TokenLine } from "./highlight.js";
import { FormatBytesOptions } from "./format.js";
//#region src/core/adapters.d.ts
/** One token array per line: what a highlighter answers. */
export type HighlightedLines = readonly TokenLine[];
/** A highlighter's answer: the lines now, or a promise of them while the engine loads what the language needs. */
export type HighlightResult = HighlightedLines | PromiseLike<HighlightedLines>;
/**
 * The one highlighting seam of kitora: code and a language in, one token array per line out. Every component that
 * shows code read-only (display's `CodeBlock` and `CodeTabs`, editors' `HighlightedCode`, the markdown preview, the
 * rich-text code block, ai-chat's code blocks) asks the highlighter in scope and never an engine, so a host swaps the
 * engine for all of them with one provider (`DisplayProvider adapters={{ highlighter }}` or `HighlighterProvider`).
 *
 * `highlight` may answer at once (the built-in regex highlighter) or with a promise (an engine that loads a grammar on
 * demand, such as `@kitora/display/shiki`). While a promise is pending the component draws `fallback`, then the
 * exact lines. Both must hold the same text split at the same newlines, so the swap never moves the layout. The text
 * of a line's tokens, concatenated, is that line of `code` (a trailing newline adds no empty last line).
 */
export interface Highlighter {
  readonly highlight: (code: string, language: CodeLanguage) => HighlightResult;
  /**
   * True for an engine whose answer can differ between the server and the browser (it loads grammars on demand, so it
   * may be ready on one and not the other). The server render and the hydration render then draw `fallback`, so both
   * agree, and the exact lines follow after hydration. Leave unset for an engine that answers the same everywhere.
   */
  readonly lazy?: boolean;
  /** Drawn while an answer is pending (and, for a `lazy` engine, on the server and while hydrating). Default the built-in highlighter. */
  readonly fallback?: (code: string, language: CodeLanguage) => HighlightedLines;
}
/** The kit's own regex highlighter (core/highlight): no dependency, 16 languages, answers at once. */
export declare const builtinHighlighter: Highlighter;
/** Whether a highlighter's answer is still pending (a promise) rather than lines. */
export declare function isPendingHighlight(result: HighlightResult): result is PromiseLike<HighlightedLines>;
/**
 * The lines to draw now for `code`: the highlighter's answer when it has one, else its fallback (the built-in highlighter
 * by default). For code outside React (a server render, a test); components use the react entry's `useHighlight`,
 * which also swaps in the exact lines when a pending answer resolves.
 */
export declare function highlightNow(highlighter: Highlighter, code: string, language: CodeLanguage): HighlightedLines;
/** Writes text to a clipboard. Rejects when the write is refused, so the UI can say "Copy failed". */
export interface ClipboardAdapter {
  readonly writeText: (text: string) => Promise<void>;
}
/**
 * Every piece of text the kit formats from a number or a date. The default (`intlFormatters`)
 * binds one locale; the trailing `locale` argument is a per-call override that the format
 * components pass from their own `locale` prop. A custom adapter may honour it or ignore it.
 */
export interface DisplayFormatters {
  /** `3 min. ago`, `in 2 days`. */
  readonly relativeTime: (date: Date, now: Date, locale?: string) => string;
  /** The absolute form shown in a timeline and in its tooltip. */
  readonly dateTime: (date: Date) => string;
  /** A relative change for a trend badge: `+12.5%`; `null` = undefined ratio. */
  readonly ratio: (ratio: number | null) => string;
  /** A compact number: `12.4K`. */
  readonly compact: (value: number) => string;
  /** Any number through `Intl.NumberFormat` options: decimal, currency, percent, unit, compact. */
  readonly number: (value: number, options?: Intl.NumberFormatOptions, locale?: string) => string;
  /** A byte count as a size: `1.5 KiB` (binary) or `1.5 kB` (decimal). */
  readonly bytes: (bytes: number, options?: FormatBytesOptions, locale?: string) => string;
  /** A date and/or time through `Intl.DateTimeFormat` options; default `{ dateStyle: "medium" }`. */
  readonly date: (date: Date, options?: Intl.DateTimeFormatOptions, locale?: string) => string;
}
/** Options for {@link intlFormatters} beyond the locale. */
export interface IntlFormattersOptions {
  /** The time zone dates and times show in (the system's when omitted); a call's own `timeZone` option wins. */
  readonly timeZone?: string;
}
/** The default formatters, on `Intl` in `locale` (the runtime's when omitted) and `options.timeZone` (the system's when omitted). */
export declare function intlFormatters(locale?: string, options?: IntlFormattersOptions): DisplayFormatters;
/** Colours of an initials fallback: any CSS colour strings. */
export interface AvatarColors {
  readonly background: string;
  readonly foreground: string;
}
/** Picks the fallback colours for a person; swap for a brand palette or colours from your user records. */
export interface AvatarPalette {
  readonly colorsFor: (name: string) => AvatarColors;
}
/** The default: a stable hue per name (`hueFor`), pastel background and dark text. */
export declare const hueAvatarPalette: AvatarPalette;
/**
 * The exact lines for `code`, waiting for the engine if it is loading: for a server render or a build step that hands
 * finished tokens to a component (`CodeBlock tokens`), so the page ships no highlighter at all.
 */
export declare function highlightExact(highlighter: Highlighter, code: string, language: CodeLanguage): Promise<HighlightedLines>;
//#endregion