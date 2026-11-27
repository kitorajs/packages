import { AnsiParser, AnsiSpan, AnsiStyle } from "./ansi.js";
//#region src/core/terminal.d.ts
/** Default number of lines kept before the oldest are dropped. */
export declare const TERMINAL_DEFAULT_SCROLLBACK = 10000;
/** Default number of submitted lines remembered by the input history. */
export declare const TERMINAL_DEFAULT_HISTORY_LIMIT = 500;
/** Tab stops every N columns, as in every terminal since the VT100. */
export declare const TERMINAL_TAB_WIDTH = 8;
/** One rendered line. `id` is unique for the life of the buffer (a stable React key); `spans` never contain newlines. */
export interface TerminalLine {
  readonly id: number;
  readonly spans: readonly AnsiSpan[];
}
/** Options for {@link createTerminalBuffer}: how much scrollback to keep and which ANSI parser to use. */
export interface TerminalBufferOptions {
  /** Max lines kept; older lines are dropped from the top. Default {@link TERMINAL_DEFAULT_SCROLLBACK}. */
  readonly scrollback?: number;
  /** Swap the ANSI parser (e.g. one that understands extra escapes); defaults to {@link createAnsiParser}. */
  readonly parser?: AnsiParser;
}
/** The scrollback of a terminal: takes raw output with ANSI escapes and keeps it as styled lines. */
export interface TerminalBuffer {
  /** Feed raw output (text with ANSI escapes); may be any slice of a stream. */
  write(chunk: string): void;
  /** Drop every line. With `keepCurrentLine`, the line being written (usually the prompt) survives at the top — Ctrl+L. */
  clear(keepCurrentLine?: boolean): void;
  /** The lines, oldest first. The array is replaced on every change, so it is safe to hand to a renderer. */
  readonly lines: readonly TerminalLine[];
  /** Write column on the last line. */
  readonly column: number;
  /** Increments on every change; a cheap snapshot key. */
  readonly version: number;
  /** Total lines ever dropped by the scrollback cap (useful for "N lines trimmed" UI). */
  readonly trimmed: number;
  /** Plain text of every line, joined with `\n`. */
  text(): string;
  /** Get told after every change. Returns the unsubscribe function. */
  subscribe(listener: () => void): () => void;
}
/** Plain text of one line. */
export declare function terminalLineText(line: TerminalLine): string;
/**
 * Write `text` over `spans` starting at `col` (pads with spaces when `col` is past the end) and
 * return the new span list. The core of `\r` redraws: "50%\r75%" leaves "75%".
 */
export declare function overwriteSpans(spans: readonly AnsiSpan[], col: number, text: string, style: AnsiStyle): AnsiSpan[];
/** Creates a {@link TerminalBuffer}, the line store behind the terminal view. */
export declare function createTerminalBuffer(options?: TerminalBufferOptions): TerminalBuffer;
/** Parse a whole ANSI string to lines in one go (static output, server rendering). */
export declare function ansiToLines(text: string): readonly TerminalLine[];
export interface TerminalInputState {
  /** The text being edited. */
  readonly value: string;
  /** Caret position in `value` (0..value.length). */
  readonly cursor: number;
  /** Submitted lines, oldest first. */
  readonly history: readonly string[];
  /** Which history entry is shown, or `null` when editing the draft. */
  readonly historyIndex: number | null;
  /** What was typed before ↑ was first pressed; ↓ past the newest entry restores it. */
  readonly draft: string;
}
/**
 * Input actions. Shapes:
 * - `set`: the native input changed (typing, paste, caret move);
 * - `history-prev` / `history-next`: ↑ / ↓;
 * - `submit`: Enter — records `value` in the history and empties the line;
 * - `reset`: Ctrl+C — drops the line without recording it.
 */
export type TerminalInputAction = {
  readonly type: "set";
  readonly value: string;
  readonly cursor?: number;
} | {
  readonly type: "history-prev" | "history-next" | "reset";
} | {
  readonly type: "submit";
  readonly historyLimit?: number;
};
/** Creates an empty input line, optionally seeded with earlier history. */
export declare function createTerminalInputState(history?: readonly string[]): TerminalInputState;
/** Applies an input action (typing, ↑ / ↓ history, Enter, Ctrl+C) to the input line state. */
export declare function terminalInputReducer(state: TerminalInputState, action: TerminalInputAction): TerminalInputState;
//#endregion