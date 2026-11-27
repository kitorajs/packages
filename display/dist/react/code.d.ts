import { CodeLanguage } from "../core/languages.js";
import { TokenLine } from "../core/highlight.js";
import { LineMark } from "../core/notation.js";
//#region src/react/code.d.ts
/** Options for `useCodeBlock`: the code, its language, highlighting, line numbers and wrap. */
export interface UseCodeBlockOptions {
  /** The source text to show. */
  readonly code: string;
  /** A language name, alias or file name; default from `fileName`, else plain text. */
  readonly language?: string | undefined;
  /** A file name to pick the language from when `language` is not given. */
  readonly fileName?: string | undefined;
  /** Replace the highlighter for this block only: one token array per line. */
  readonly tokenize?: ((code: string, language: CodeLanguage) => readonly TokenLine[]) | undefined;
  /**
   * Finished lines for `code`, highlighted on the server or at build time (`highlightExact`, or `unpackTokenLines` of a
   * packed payload): drawn as they are, exact from the first render, and no highlighter is asked. Must hold `code`'s
   * text split at its newlines. Wins over `tokenize`.
   */
  readonly tokens?: readonly TokenLine[] | undefined;
  /** Lines to highlight: `"2,4-6"` or `[2, 4, 5, 6]`, numbered as displayed. */
  readonly highlight?: string | readonly number[] | undefined;
  /** Lines shown as added (a `+` and a green wash), numbered as displayed: `"3"`, `"3-5"` or an array. */
  readonly added?: string | readonly number[] | undefined;
  /** Lines shown as removed (a `−` and a red wash), numbered as displayed. */
  readonly removed?: string | readonly number[] | undefined;
  /** Lines to focus: every other line is blurred until the pointer or focus is in the block. */
  readonly focus?: string | readonly number[] | undefined;
  /** Lines marked as errors (a red wash and edge, announced as "Error"). */
  readonly errors?: string | readonly number[] | undefined;
  /** Lines marked as warnings (an amber wash and edge, announced as "Warning"). */
  readonly warnings?: string | readonly number[] | undefined;
  /** Words to highlight wherever they appear. */
  readonly words?: readonly string[] | undefined;
  /**
   * Read Shiki-style notation comments out of the code (`// [!code ++]`, `--`, `highlight`, `focus`, `error`, `warning`,
   * `word:name`, each with an optional `:N` line count): their marks join the props' and the comments are neither shown
   * nor copied.
   * @default false
   */
  readonly notation?: boolean | undefined;
  /**
   * The first line's number.
   * @default 1
   */
  readonly startLine?: number | undefined;
  /** Line numbers; default true for more than one line. */
  readonly lineNumbers?: boolean | undefined;
  /** Controlled soft-wrap. */
  readonly wrap?: boolean | undefined;
  /**
   * Whether long lines soft-wrap at first when uncontrolled.
   * @default false
   */
  readonly defaultWrap?: boolean | undefined;
  /** Called when soft-wrap is turned on or off, with the new value. */
  readonly onWrapChange?: ((wrap: boolean) => void) | undefined;
}
export interface CodeBlockState {
  /** The source text shown (and copied): `code` without its notation comments when `notation` is on. */
  readonly code: string;
  /** The resolved language (`text` when unknown). */
  readonly language: CodeLanguage;
  /** The highlighted lines: one token array per line. */
  readonly lines: readonly TokenLine[];
  /** False while a lazy engine's fallback is drawn, true once the lines are its exact answer. */
  readonly exact: boolean;
  /** Displayed numbers of the highlighted lines (from `highlight` and `[!code highlight]`). */
  readonly marked: ReadonlySet<number>;
  /** The marks of each marked line, by displayed number. */
  readonly marks: ReadonlyMap<number, ReadonlySet<LineMark>>;
  /** The words to highlight on each line, by displayed number (the `words` prop on every line, plus `[!code word:…]`). */
  readonly wordsOf: (line: number) => readonly string[];
  /** Whether some line is focused (the others are then blurred until the block is hovered or focused). */
  readonly focusing: boolean;
  /** Whether some line is marked added or removed (every line then gets a sign column, so the code stays aligned). */
  readonly signs: boolean;
  /** The first line's number. */
  readonly startLine: number;
  /** Whether line numbers show. */
  readonly lineNumbers: boolean;
  /** Width of the widest line number, in characters. */
  readonly gutterChars: number;
  /** Whether long lines soft-wrap. */
  readonly wrap: boolean;
  /** Turns soft-wrap on or off. */
  readonly setWrap: (wrap: boolean) => void;
}
/** A code block's state without markup: the resolved language, the highlighted lines, the marked line numbers and wrap. Use it to draw a code block of your own. */
export declare function useCodeBlock({ code: source, language, fileName, tokenize, tokens, highlight, added, removed, focus, errors, warnings, words, notation, startLine, lineNumbers, wrap, defaultWrap, onWrapChange }: UseCodeBlockOptions): CodeBlockState;
//#endregion