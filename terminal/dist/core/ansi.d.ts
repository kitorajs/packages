//#region src/core/ansi.d.ts
/**
 * A colour as the parser saw it. Shapes:
 * - `number` 0..255: a palette index (0..7 normal, 8..15 bright, 16..231 the 6x6x6 cube, 232..255 greys);
 * - `string` `#rrggbb`: a truecolor value from `38;2;r;g;b` / `48;2;r;g;b`.
 * `undefined` on a style means "the terminal's default foreground / background".
 */
export type AnsiColor = number | string;
/** The SGR state a run of text was printed with. Every field optional; absent means off / default. */
export interface AnsiStyle {
  readonly fg?: AnsiColor;
  readonly bg?: AnsiColor;
  readonly bold?: boolean;
  readonly dim?: boolean;
  readonly italic?: boolean;
  readonly underline?: boolean;
  readonly inverse?: boolean;
  readonly strike?: boolean;
}
/** A run of text with one style. Adjacent runs with the same style object are merged by the buffer. */
export interface AnsiSpan {
  readonly text: string;
  readonly style: AnsiStyle;
}
/** The one shared "no attributes" style; spans compare styles by reference, so reuse this. */
export declare const ANSI_PLAIN_STYLE: AnsiStyle;
/**
 * What the parser emits. Shapes:
 * - `text`: printable characters in the current style (never contains control characters);
 * - `newline` (LF), `carriage-return` (CR), `backspace` (BS), `tab` (HT);
 * - `erase-line` with `mode` 0 = cursor to end, 1 = start to cursor, 2 = whole line (ESC[nK);
 * - `erase-display` with `mode` 0/1/2/3 (ESC[nJ; 2 and 3 clear the view);
 * - `cursor-home` (ESC[H / ESC[1;1H; a view only uses it to reset the column).
 */
export type AnsiToken = {
  readonly type: "text";
  readonly text: string;
  readonly style: AnsiStyle;
} | {
  readonly type: "newline" | "carriage-return" | "backspace" | "tab";
} | {
  readonly type: "erase-line" | "erase-display";
  readonly mode: number;
} | {
  readonly type: "cursor-home";
};
/** An unfinished escape longer than this is junk (or a binary stream): drop it instead of buffering forever. */
export declare const ANSI_MAX_PENDING_SEQUENCE = 512;
/** The streaming parser. Keep one per output stream: it carries the current style and any half-read escape between chunks. */
export interface AnsiParser {
  /** Parse one chunk; returns the tokens it completes. Incomplete trailing escapes wait for the next chunk. */
  feed(chunk: string): AnsiToken[];
  /** The SGR style in force right now (what the next text will be printed with). */
  readonly style: AnsiStyle;
  /** Forget the style and any pending partial escape. */
  reset(): void;
}
/** Creates a streaming ANSI parser that turns raw terminal output into styled text tokens, chunk by chunk. */
export declare function createAnsiParser(): AnsiParser;
/** Apply one SGR parameter list (the part between `ESC[` and `m`) to `prev`. */
export declare function applySgr(prev: AnsiStyle, params: string): AnsiStyle;
/** The CSS colour for palette index 16..255 (the fixed part of the xterm palette). 0..15 are themeable and handled by {@link ansiColorCss}. */
export declare function ansi256Hex(index: number): string;
/**
 * The fallback 16-colour palette (xterm-ish), used when a theme sets no `--terminal-ansi-N`
 * variable. Themes override per index through CSS custom properties, so the parser output never
 * bakes in one look.
 */
export declare const ANSI_FALLBACK_PALETTE: readonly string[];
/** CSS custom-property names a theme sets: `--terminal-ansi-0`..`15`, plus fg/bg for default and inverse text. */
export declare const TERMINAL_CSS_VARS: {
  readonly ansi: (i: number) => string;
  readonly foreground: "--terminal-fg";
  readonly background: "--terminal-bg";
  readonly cursor: "--terminal-cursor";
  readonly selection: "--terminal-selection";
};
/** CSS for one colour: palette 0..15 go through the theme variable (with the fallback), 16..255 and truecolor are literal. */
export declare function ansiColorCss(color: AnsiColor): string;
/** Plain inline-style object for a span (framework-free so any renderer can use it). */
export interface AnsiCss {
  color?: string;
  backgroundColor?: string;
  fontWeight?: number;
  fontStyle?: "italic";
  opacity?: number;
  textDecoration?: string;
}
/** Map a style to inline CSS. Returns `undefined` for the plain style, so most spans carry no style attribute. */
export declare function ansiStyleCss(style: AnsiStyle): AnsiCss | undefined;
/** Strip every escape and control character except newlines: the plain text a "copy" should yield. */
export declare function stripAnsi(text: string): string;
/** The SGR codes that recreate `style` from a reset; `""` for the plain style. */
export declare function ansiStyleSgr(style: AnsiStyle): string;
/** Serialise spans back to an ANSI string (re-printing a prompt, exporting with colour). */
export declare function ansiSpansToString(spans: readonly AnsiSpan[]): string;
//#endregion