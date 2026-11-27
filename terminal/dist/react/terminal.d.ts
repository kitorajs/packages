import { AnsiSpan } from "../core/ansi.js";
import { TerminalBuffer, TerminalInputAction, TerminalInputState, TerminalLine } from "../core/terminal.js";
import { TerminalCompletion, TerminalSession } from "../core/shell.js";
import { TextCopier } from "../core/io.js";
import { HTMLAttributes, InputHTMLAttributes, ReactNode, RefObject } from "react";
//#region src/react/terminal.d.ts
/** Default row height in px; matches the ui preset's 12.5px mono text with a 1.45 line height. */
export declare const TERMINAL_ROW_HEIGHT = 18;
/** Cursor blink half-period in ms (xterm's default). */
export declare const TERMINAL_CURSOR_BLINK_MS = 530;
/** Options for {@link useTerminal} (and `TerminalView.Root`): the session behind the view, the buffer and the input line. */
export interface UseTerminalOptions {
  /** What sits behind the view. Without one the terminal is an output-only view (unless `onSubmit` is set). */
  readonly session?: TerminalSession;
  /** Max lines kept. Default 10k. Read once. */
  readonly scrollback?: number;
  /** ANSI text written once when the buffer is created (static output, a preloaded log). */
  readonly initialOutput?: string;
  /** Seed the input history (oldest first). Read once. */
  readonly history?: readonly string[];
  /** Most submitted lines kept in the input history; when unset, {@link TERMINAL_DEFAULT_HISTORY_LIMIT} (500). */
  readonly historyLimit?: number;
  /** Show the input line. Default: on when there is a session or an `onSubmit`. */
  readonly input?: boolean;
  /** Called with every submitted line (in addition to `session.write`). */
  readonly onSubmit?: (line: string) => void;
  /** Tab completion; overrides `session.complete`. */
  readonly onComplete?: (line: string, cursor: number) => TerminalCompletion | Promise<TerminalCompletion>;
  /** Bring your own buffer (shared between two views, or written from outside React). */
  readonly buffer?: TerminalBuffer;
  /** Where Ctrl+C on a selection and the "Copy" action put text. Default: the browser clipboard (`copyText`). */
  readonly copy?: TextCopier;
}
/** Everything the parts (or your own markup) need. Stable functions; `lines` / `input` change with state. */
export interface TerminalController {
  readonly buffer: TerminalBuffer;
  /** Snapshot of the buffer's lines for this render. */
  readonly lines: readonly TerminalLine[];
  readonly input: TerminalInputState;
  readonly inputEnabled: boolean;
  /** Whether submitted lines and ^C are echoed by the view (from `session.localEcho`, default true). */
  readonly localEcho: boolean;
  dispatch(action: TerminalInputAction): void;
  /** Write output to the buffer directly. */
  write(text: string): void;
  /** Clear the screen; keeps the current line (the prompt), like Ctrl+L. */
  clear(): void;
  /** Enter. */
  submit(): void;
  /** Ctrl+C. */
  interrupt(): void;
  /** Tab. */
  complete(): Promise<void>;
  /** Focus the input. */
  focus(): void;
  /** Copy text through the `copy` adapter (the browser clipboard by default). */
  copy(text: string): void;
  /** The viewport's size in character cells changed; forwarded to `session.resize`. */
  resize(cols: number, rows: number): void;
  /** The hidden native input, once `TerminalView.Input` mounted. */
  readonly inputRef: RefObject<HTMLInputElement | null>;
}
/** Creates a terminal controller: the buffer, the input line and the actions the parts call. Pass it to `TerminalView.Root` to drive the view from outside. */
export declare function useTerminal(options?: UseTerminalOptions): TerminalController;
interface TerminalContextValue {
  readonly terminal: TerminalController;
  readonly rowHeight: number;
  readonly focused: boolean;
  readonly setFocused: (focused: boolean) => void;
  readonly following: boolean;
  readonly setFollowing: (following: boolean) => void;
  readonly blink: boolean;
  /** Scroll the viewport to the bottom and resume following. */
  readonly scrollToBottom: () => void;
  /** Internal: the mounted viewport element and the live follow flag (read during scroll, so a ref). */
  readonly viewportRef: RefObject<HTMLElement | null>;
  readonly followRef: RefObject<boolean>;
  /** Internal: the mounted viewport's stick-to-bottom `toBottom` (null while no viewport is mounted). */
  readonly toBottomRef: RefObject<(() => void) | null>;
}
/** The nearest `TerminalView.Root`'s state; throws outside one so a misplaced part fails loudly. */
export declare function useTerminalContext(): TerminalContextValue;
export interface TerminalRootProps extends UseTerminalOptions, Omit<HTMLAttributes<HTMLDivElement>, "onSubmit"> {
  /** A controller from `useTerminal`; without one, Root creates its own from the options. */
  readonly terminal?: TerminalController;
  /**
   * Row height in px; every line is exactly this tall (fixed heights keep 100k lines virtual).
   * @default 18
   */
  readonly rowHeight?: number;
  /**
   * Whether the cursor blinks (always off under prefers-reduced-motion).
   * @default true
   */
  readonly cursorBlink?: boolean;
  /** Controlled follow-tail: true pins the view to the newest line, false holds it where it is. */
  readonly following?: boolean;
  /**
   * Uncontrolled initial follow-tail: whether the view starts pinned to the newest line.
   * @default true
   */
  readonly defaultFollowing?: boolean;
  /** Called when follow-tail changes (the user scrolled up, or back to the bottom, or "jump to latest"). */
  readonly onFollowingChange?: (following: boolean) => void;
  /** The parts inside the terminal (`TerminalView.Viewport` and your own markup). */
  readonly children?: ReactNode;
}
/** Root of the headless terminal: holds the controller, follow-tail and focus state the other parts read, and focuses the input on click. */
declare function Root({ terminal: given, session, scrollback, initialOutput, history, historyLimit, input, onSubmit, onComplete, buffer, copy, rowHeight, cursorBlink, following: followingProp, defaultFollowing, onFollowingChange, children, onMouseUp, onKeyDown, ...rest }: TerminalRootProps): import("react/jsx-runtime").JSX.Element;
/** Where a line sits, passed to a custom `TerminalView.Viewport` line renderer. */
export interface TerminalLineInfo {
  readonly index: number;
  readonly isLast: boolean;
}
export interface TerminalViewportProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  /** Render one line; defaults to `<TerminalView.Line>`. */
  readonly children?: (line: TerminalLine, info: TerminalLineInfo) => ReactNode;
  /** Extra rows rendered beyond each edge. */
  readonly overscan?: number;
  /** Class for the inner box that holds the rows (sets padding and width). */
  readonly contentClassName?: string;
}
/** The scrolling area of the terminal: renders only the visible lines, follows the newest output and reports its size in character cells. */
declare function Viewport({ children, overscan, contentClassName, ...rest }: TerminalViewportProps): import("react/jsx-runtime").JSX.Element;
export interface TerminalLineProps extends HTMLAttributes<HTMLDivElement> {
  /** The line to render. */
  readonly line: TerminalLine;
  /** The last line also draws the input (`Prompt`) when input is enabled. */
  readonly isLast?: boolean;
  /** Swap how a span renders (links, highlighting). */
  readonly renderSpan?: (span: AnsiSpan, index: number) => ReactNode;
  /** Rendered after the spans on the last line; defaults to `<TerminalView.Prompt />`. */
  readonly prompt?: ReactNode;
}
declare function LineImpl({ line, isLast, renderSpan, prompt, style, ...rest }: TerminalLineProps): import("react/jsx-runtime").JSX.Element;
export interface TerminalSpanProps extends HTMLAttributes<HTMLSpanElement> {
  /** The styled run of text to render. */
  readonly span: AnsiSpan;
}
/** One styled run of text inside a terminal line, coloured from its ANSI style. */
declare function Span({ span, style, ...rest }: TerminalSpanProps): import("react/jsx-runtime").JSX.Element;
export interface TerminalPromptProps extends Omit<HTMLAttributes<HTMLSpanElement>, "prefix"> {
  /** A static prefix drawn before the typed text (for sessions that do not print a prompt). */
  readonly prefix?: ReactNode;
}
/** The line being typed, with the cursor at the caret. */
declare function Prompt({ prefix, ...rest }: TerminalPromptProps): import("react/jsx-runtime").JSX.Element;
export interface TerminalCursorProps extends HTMLAttributes<HTMLSpanElement> {
  /** The character under the cursor; a space at the end of the line. */
  readonly char?: string;
}
/** The block cursor. `data-on` toggles while focused and blinking; `data-focused` lets an unfocused terminal draw a hollow one. */
declare function Cursor({ char, ...rest }: TerminalCursorProps): import("react/jsx-runtime").JSX.Element;
/** Props of `TerminalView.Input`: any native input attribute except `value` and `onChange`, which the terminal owns. */
export type TerminalInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">;
/**
 * The hidden native input that owns the keyboard (and IME, paste, mobile keyboards). It is
 * visually hidden but focusable; the visible text is drawn by `Prompt`. Keys: Enter submit, ↑/↓
 * history, Tab complete, Ctrl+C interrupt (or copy when text is selected), Ctrl+L clear.
 */
declare function Input({ onKeyDown, onFocus, onBlur, style, ...rest }: TerminalInputProps): import("react/jsx-runtime").JSX.Element | null;
/** The headless terminal parts. Compose them, or use the styled `Terminal` preset from the ui layer. */
export declare const TerminalView: {
  readonly Root: typeof Root;
  readonly Viewport: typeof Viewport;
  readonly Line: import("react").MemoExoticComponent<typeof LineImpl>;
  readonly Span: typeof Span;
  readonly Cursor: typeof Cursor;
  readonly Prompt: typeof Prompt;
  readonly Input: typeof Input;
};
//#endregion
export {};