//#region src/core/log.d.ts
/** A level name. The six defaults are listed; any other string is allowed (extensible levels). */
export type LogLevel = "trace" | "debug" | "info" | "warn" | "error" | "fatal" | (string & {});
/** One level the viewer knows about: its canonical name, a short label and the raw spellings it absorbs. */
export interface LogLevelSpec {
  readonly name: LogLevel;
  /** Short label for toggles (defaults to the upper-cased name). */
  readonly label?: string;
  /** Lower-case spellings that normalise to this level ("warning", "err", pino's "40"…). */
  readonly aliases?: readonly string[];
}
/** The default levels, least to most severe. Pass your own list to the parser and the viewer to extend it. */
export declare const LOG_LEVELS: readonly LogLevelSpec[];
/** The level a line gets when the parser finds none. */
export declare const LOG_FALLBACK_LEVEL: LogLevel;
/** Map a raw level spelling ("WARNING", "Err", 50) onto a known level name, or `undefined`. */
export declare function normalizeLogLevel(raw: unknown, levels?: readonly LogLevelSpec[]): LogLevel | undefined;
/** A JSON value, narrowed from `unknown` (structured fields of a JSON log line). */
export type LogJson = string | number | boolean | null | readonly LogJson[] | {
  readonly [key: string]: LogJson;
};
/** Structured fields carried by an entry. */
export type LogFields = {
  readonly [key: string]: LogJson;
};
/** One log line, parsed. */
export interface LogEntry {
  /** Stable id assigned by whoever collects the entries (the viewer numbers them in arrival order). */
  readonly id: number;
  /** Epoch ms, when the line carried a timestamp. */
  readonly time?: number;
  readonly level: LogLevel;
  /** Logger / service / component name. */
  readonly source?: string;
  readonly message: string;
  /** Structured fields (the remaining keys of a JSON line). */
  readonly fields?: LogFields;
  /** The original line. */
  readonly raw: string;
  /** Whether the line was JSON. */
  readonly json: boolean;
  /** What filter and search test: message, source and flattened fields. */
  readonly text: string;
}
/** What a source may hand the viewer instead of a raw line: an already-structured record. */
export interface LogEntryInit {
  readonly time?: number;
  readonly level?: string;
  readonly source?: string;
  readonly message: string;
  readonly fields?: LogFields;
}
/** Narrow an unknown value (e.g. from `JSON.parse`) into a {@link LogJson}; functions and the like become strings. */
export declare function toLogJson(value: unknown): LogJson;
/** A field value as one short string (`k=v` text, the detail view's leaf). */
export declare function formatLogJson(value: LogJson): string;
/** Build an entry from its parts, computing the searchable `text`. */
export declare function createLogEntry(id: number, init: LogEntryInit & {
  readonly raw?: string;
  readonly json?: boolean;
}, levels?: readonly LogLevelSpec[]): LogEntry;
/** The parser seam: one raw line in, one entry out. Must never throw; garbage becomes a plain message. */
export interface LogParser {
  parse(line: string, id: number): LogEntry;
}
/** Options for {@link createLogParser}: the known levels and which JSON keys hold each part of an entry. */
export interface LogParserOptions {
  /** Known levels (defaults to {@link LOG_LEVELS}). */
  readonly levels?: readonly LogLevelSpec[];
  /** JSON keys tried, in order, for each part. */
  readonly levelKeys?: readonly string[];
  readonly messageKeys?: readonly string[];
  readonly timeKeys?: readonly string[];
  readonly sourceKeys?: readonly string[];
}
/** JSON keys tried, in order, for an entry's level. */
export declare const LOG_LEVEL_KEYS: readonly ["level", "lvl", "severity", "levelname", "log.level"];
/** JSON keys tried, in order, for an entry's message. */
export declare const LOG_MESSAGE_KEYS: readonly ["msg", "message", "text", "event"];
/** JSON keys tried, in order, for an entry's time. */
export declare const LOG_TIME_KEYS: readonly ["time", "ts", "timestamp", "@timestamp", "t"];
/** JSON keys tried, in order, for an entry's source (logger or service name). */
export declare const LOG_SOURCE_KEYS: readonly ["logger", "source", "name", "service", "component", "module"];
/** Parse a timestamp field: ISO strings, epoch ms, or epoch seconds. */
export declare function parseLogTime(raw: unknown): number | undefined;
/** The default parser: JSON lines (common keys) and plain `TIME LEVEL [source] message` lines. */
export declare function createLogParser(options?: LogParserOptions): LogParser;
/** The parser the viewer uses unless you pass your own. */
export declare const defaultLogParser: LogParser;
/** Parse a whole text blob (one entry per non-empty line), numbering from `firstId`. */
export declare function parseLogText(text: string, parser?: LogParser, firstId?: number): LogEntry[];
/** What the viewer shows: hidden levels plus a text query (substring, or `/regex/flags`). */
export interface LogFilter {
  readonly hiddenLevels: readonly LogLevel[];
  readonly text: string;
}
/** A filter that hides nothing: every level shown and no text query. */
export declare const EMPTY_LOG_FILTER: LogFilter;
/** A compiled query: a RegExp (always global-free), or an error for a broken `/regex/`. */
export type LogQuery = {
  readonly ok: true;
  readonly regex: RegExp | undefined;
} | {
  readonly ok: false;
  readonly error: string;
};
/**
 * Compile a filter or search string. `/expr/flags` is a regex (a broken one returns `{ok:false}`);
 * anything else is a substring, case-insensitive unless it holds an upper-case letter (smart case).
 * The empty string compiles to `regex: undefined`, meaning "match everything".
 */
export declare function compileLogQuery(query: string): LogQuery;
/** Indexes of the entries a filter keeps, in order. A broken regex keeps everything the level filter keeps. */
export declare function filterLogEntries(entries: readonly LogEntry[], filter: LogFilter): Int32Array;
/** Positions (into `visible`) of the visible entries the search query hits. */
export declare function searchLogEntries(entries: readonly LogEntry[], visible: Int32Array, query: string): Int32Array;
/** `[start, end)` character ranges of every match of `query` in `text`, for highlighting. Zero-length matches are skipped. */
export declare function logMatchRanges(text: string, query: string): Array<readonly [number, number]>;
/** Count entries per level (all entries, ignoring the filter), for the level toggles. */
export declare function countLogLevels(entries: readonly LogEntry[]): ReadonlyMap<LogLevel, number>;
/** The next search hit position after (or before) `current`, wrapping around; -1 when there are no hits. */
export declare function stepLogHit(hitCount: number, current: number, direction: 1 | -1): number;
/** One line of an entry's expanded key/value view. */
export interface LogDetailLine {
  readonly depth: number;
  /** Key, or array index, or `undefined` for a closing bracket line. */
  readonly key?: string;
  readonly kind: "string" | "number" | "boolean" | "null" | "object" | "array" | "close";
  /** Leaf text, or `{` / `[` / `}` / `]` for structure lines. */
  readonly text: string;
}
/** Flatten an entry's fields into pretty, colourable lines (one per leaf or bracket). Empty when it has no fields. */
export declare function logDetailLines(entry: LogEntry): readonly LogDetailLine[];
/**
 * Row layout in whole LINES. Every row is 1+ lines tall (a wrapped message or an expanded JSON
 * detail adds lines), so the virtual list scrolls over line slots at a fixed line height and maps a
 * slot back to its row by binary search over the prefix table. This is the "measured row with an
 * offset table" approach, but heights are COMPUTED (line counts), never measured from the DOM, so
 * a 100k-row layout is one O(n) pass and a lookup is O(log n). With no row taller than one line the
 * table is skipped entirely (`offsets` is undefined and slot === row).
 */
export interface LogLineLayout {
  readonly rows: number;
  readonly totalLines: number;
  /** Prefix sums: `offsets[i]` is the first line of row i; length rows + 1. */
  readonly offsets: Int32Array | undefined;
}
/** Build a layout; `linesOf(row)` returns the row's height in lines (≥ 1). Pass `undefined` for all-single-line rows. */
export declare function createLogLineLayout(rows: number, linesOf?: (row: number) => number): LogLineLayout;
/** The row covering line slot `line`. */
export declare function logRowAtLine(layout: LogLineLayout, line: number): number;
/** First line slot of `row`. */
export declare function logLineOfRow(layout: LogLineLayout, row: number): number;
/** Height of `row` in lines. */
export declare function logRowLines(layout: LogLineLayout, row: number): number;
/** Lines a message of `length` characters takes when wrapped at `columns` characters (monospace, break-anywhere). */
export declare function logWrappedLines(message: string, columns: number): number;
/** How {@link formatLogTime} shows a time: the clock time, or the time since a base. */
export type LogTimeMode = "absolute" | "relative";
/** `HH:MM:SS.mmm` (UTC, so a log reads the same everywhere) or `+M:SS.mmm` since `base`. */
export declare function formatLogTime(time: number | undefined, mode: LogTimeMode, base?: number): string;
/** Entries as plain text, one raw line each (export, copy). */
export declare function logEntriesToText(entries: readonly LogEntry[], indexes?: Int32Array): string;
/** What a source emits: a raw line (parsed by the viewer's parser) or an already-structured record. */
export type LogSourceItem = string | LogEntryInit;
/**
 * The streaming seam: anything that pushes log lines (a WebSocket, an SSE stream, `docker logs`,
 * a tail of a file through your backend). `subscribe` delivers batches and returns an unsubscribe;
 * `snapshot` (optional) hands over what was emitted before the subscription.
 */
export interface LogSource {
  subscribe(listener: (batch: readonly LogSourceItem[]) => void): () => void;
  snapshot?(): readonly LogSourceItem[];
}
/** An in-memory source you push into; keeps up to `limit` items for late subscribers. */
export interface MemoryLogSource extends LogSource {
  push(...items: LogSourceItem[]): void;
  clear(): void;
}
/** How many items {@link createMemoryLogSource} keeps by default. */
export declare const MEMORY_LOG_SOURCE_LIMIT = 100000;
/** Creates an in-memory log source you push items into; it keeps the newest `limit` items and replays them to late subscribers. */
export declare function createMemoryLogSource(initial?: readonly LogSourceItem[], limit?: number): MemoryLogSource;
/** A small deterministic PRNG (mulberry32), so generated logs are the same on every run. */
export declare function createLogRandom(seed: number): () => number;
/** Options for the fake log generator: the seed, start time, spacing and share of JSON lines. */
export interface FakeLogOptions {
  readonly seed?: number;
  /** Epoch ms of the first line. */
  readonly start?: number;
  /** Mean gap between lines in ms. */
  readonly gapMs?: number;
  /** Share of lines emitted as JSON (0..1). */
  readonly jsonRatio?: number;
}
/** A generator of realistic API-server lines: requests, slow queries, retries, auth failures, the odd panic. */
export declare function createFakeLogGenerator(options?: FakeLogOptions): () => string;
/** `count` generated lines, for the 100k-line case. */
export declare function generateFakeLogLines(count: number, options?: FakeLogOptions): string[];
/** Options for {@link createFakeLogSource}: the generator options plus how often and how many lines it emits. */
export interface FakeLogSourceOptions extends FakeLogOptions {
  /** Ms between batches. */
  readonly intervalMs?: number;
  /** Most lines per batch (each batch is 1..burst). */
  readonly burst?: number;
}
/** A live source that emits generated lines on a timer while anyone is subscribed. Timestamps track the wall clock. */
export declare function createFakeLogSource(options?: FakeLogSourceOptions): LogSource;
//#endregion