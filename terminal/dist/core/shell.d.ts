//#region src/core/shell.d.ts
/** What a Tab press asks the session for, and what it may answer. */
export interface TerminalCompletion {
  /** Replace the input line with this (e.g. the completed word). Omit to leave the line alone. */
  readonly value?: string;
  /** Several matches: the view prints them under the line, like bash's double-Tab. */
  readonly candidates?: readonly string[];
}
/**
 * The adapter a terminal view talks to. Only `write` and `subscribe` are required.
 * Line mode (the default): the view edits the line locally, echoes it and calls `write(line + "\n")`
 * on Enter. A raw pty adapter sets `localEcho: false` and echoes on its own.
 */
export interface TerminalSession {
  /** Send input (a submitted line ends with `\n`). */
  write(data: string): void;
  /** Receive output chunks (text with ANSI escapes). Returns the unsubscribe function. Chunks emitted before the first subscriber should be buffered and replayed to it. */
  subscribe(listener: (chunk: string) => void): () => void;
  /** Ctrl+C. Without it the view only drops the input line. */
  interrupt?(): void;
  /** The view's size in character cells changed. */
  resize?(cols: number, rows: number): void;
  /** Tab. May be async (a server round trip). */
  complete?(line: string, cursor: number): TerminalCompletion | Promise<TerminalCompletion>;
  /** Stop timers, close sockets. The view never calls this on a session it was handed; the owner does. */
  dispose?(): void;
  /** Whether the view should echo submitted lines (and ^C) itself. Default `true`. */
  readonly localEcho?: boolean;
}
/** A tiny output fan-out with replay of everything written before the first subscriber. */
export interface ShellOutput {
  emit(chunk: string): void;
  subscribe(listener: (chunk: string) => void): () => void;
}
/** Creates a {@link ShellOutput}; chunks emitted before the first subscriber are kept and replayed to it. */
export declare function createShellOutput(): ShellOutput;
/** Everything a fake-shell command gets. */
export interface ShellCommandContext {
  /** Arguments after the command name, split on whitespace (quotes respected). */
  readonly args: readonly string[];
  /** Print output (ANSI allowed). Use `\r\n` or `\n`; both end a line. */
  write(text: string): void;
  /** Aborted on Ctrl+C. Long commands should check it or pass it to `sleep`. */
  readonly signal: AbortSignal;
  /** Wait `ms`, rejecting early when interrupted. */
  sleep(ms: number): Promise<void>;
  /** The shell's files (read-only view). */
  readonly files: Readonly<Record<string, string>>;
}
/** A command: may run synchronously or return a promise (streamed output). */
export type ShellCommand = (ctx: ShellCommandContext) => void | Promise<void>;
/** Options for the fake shell: the prompt, banner, commands and in-memory files. */
export interface FakeShellOptions {
  /** Prompt, ANSI allowed. Default a green `user@kitora` and a blue `~`. */
  readonly prompt?: string;
  /** Printed once before the first prompt. Pass `""` for none. */
  readonly banner?: string;
  /** Extra commands (or overrides of the built-ins), by name. */
  readonly commands?: Readonly<Record<string, ShellCommand>>;
  /** The in-memory files `ls`, `cat` and `tree` see. */
  readonly files?: Readonly<Record<string, string>>;
}
/** The default prompt of the fake shell. */
export declare const SHELL_DEFAULT_PROMPT: string;
/** Split a command line on whitespace, honouring single and double quotes. */
export declare function splitShellArgs(line: string): string[];
/** The fake shell's extra surface beyond {@link TerminalSession}. */
export interface FakeShell extends TerminalSession {
  /** Whether a command is running (input typed now is queued until the next prompt). */
  readonly busy: boolean;
  /** Run a line as if typed (echoes it after the prompt first). Handy for scripted demos. */
  run(line: string): Promise<void>;
  /** Stop the running command (or print a fresh prompt when idle). */
  interrupt(): void;
}
/** The default demo session: in-memory files, the built-in commands, streamed output and interrupts. */
export declare function createFakeShell(options?: FakeShellOptions): FakeShell;
//#endregion