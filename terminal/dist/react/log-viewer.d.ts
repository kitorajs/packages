import { LogDetailLine, LogEntry, LogFilter, LogLevel, LogLevelSpec, LogParser, LogSource, LogTimeMode } from "../core/log.js";
import { TextCopier, TextDownloader } from "../core/io.js";
import { ButtonHTMLAttributes, HTMLAttributes, InputHTMLAttributes, ReactNode } from "react";
//#region src/react/log-viewer.d.ts
/** Default px height of one text line (a single-line row). */
export declare const LOG_LINE_HEIGHT = 20;
/** Default cap on entries kept from a live source; the oldest are dropped first. */
export declare const LOG_MAX_ENTRIES = 50000;
/** Options for {@link useLogViewer}: where entries come from, how they are parsed, and the filter, search, follow, wrap and time state (each controlled or uncontrolled). */
export interface UseLogViewerOptions {
  /** Already-parsed entries (static). */
  readonly entries?: readonly LogEntry[];
  /** Raw lines (static), parsed once with `parser`. */
  readonly lines?: readonly string[];
  /** A live source; when set it wins over `entries` / `lines`. Swap the object to reset. */
  readonly source?: LogSource;
  /** Line parser for `lines` and string items from `source` (defaults to {@link defaultLogParser}). */
  readonly parser?: LogParser;
  /** Known levels, in toggle order (defaults to {@link LOG_LEVELS}). */
  readonly levels?: readonly LogLevelSpec[];
  /** Cap on entries kept from a live source. */
  readonly maxEntries?: number;
  /** Px height of one line. */
  readonly lineHeight?: number;
  /** Controlled filter: hidden levels plus a text query; rows that do not match are hidden. */
  readonly filter?: LogFilter;
  /** Uncontrolled initial filter; when unset, {@link EMPTY_LOG_FILTER} (nothing hidden). */
  readonly defaultFilter?: LogFilter;
  /** Called when the filter changes, with the new filter. */
  readonly onFilterChange?: (filter: LogFilter) => void;
  /** Controlled search query (substring or `/regex/flags`); hits are highlighted and stepped through, nothing is hidden. */
  readonly search?: string;
  /** Uncontrolled initial search query; when unset, empty. */
  readonly defaultSearch?: string;
  /** Called when the search query changes, with the new query. */
  readonly onSearchChange?: (search: string) => void;
  /** Controlled follow tail: true keeps the list pinned to the newest entry. */
  readonly follow?: boolean;
  /** Uncontrolled initial follow tail; when unset, on for a live `source` and off otherwise. */
  readonly defaultFollow?: boolean;
  /** Called when follow tail changes, with the new value. */
  readonly onFollowChange?: (follow: boolean) => void;
  /** Controlled line wrapping: whether long messages wrap instead of scrolling sideways. */
  readonly wrap?: boolean;
  /** Uncontrolled initial line wrapping; when unset, off. */
  readonly defaultWrap?: boolean;
  /** Called when line wrapping changes, with the new value. */
  readonly onWrapChange?: (wrap: boolean) => void;
  /** Controlled timestamp mode: clock time, or time since the first entry. */
  readonly timeMode?: LogTimeMode;
  /** Uncontrolled initial timestamp mode; when unset, `"absolute"`. */
  readonly defaultTimeMode?: LogTimeMode;
  /** Called when the timestamp mode changes, with the new mode. */
  readonly onTimeModeChange?: (mode: LogTimeMode) => void;
  /** File name for {@link LogViewerState.exportVisible}. */
  readonly exportFileName?: string;
  /** Where "Copy line" puts the raw line. Default: the browser clipboard (`copyText`). Return `false` to report a failed copy. */
  readonly copy?: TextCopier;
  /** Where "Export" sends the visible lines. Default: a browser download (`downloadText`). */
  readonly download?: TextDownloader;
  /** Formats a timestamp for `LogView.Time` (a locale, a timezone, a `dayjs` call). Default {@link formatLogTime}. */
  readonly formatTime?: LogTimeFormatter;
}
/** Formats an entry's epoch-ms time for display; `base` is the first entry's time, for relative mode. */
export type LogTimeFormatter = (time: number, mode: LogTimeMode, base: number) => string;
/** The imperative bit the list registers so search steps and "jump" can scroll it. */
interface LogListHandle {
  scrollToPosition(position: number): void;
}
export interface LogViewerState {
  /** Every entry kept, oldest first. */
  readonly entries: readonly LogEntry[];
  /** The known levels, in toggle order. */
  readonly levels: readonly LogLevelSpec[];
  /** Entry indexes the filter keeps, in order. */
  readonly visible: Int32Array;
  /** ms the last filter pass took. */
  readonly filterMs: number;
  /** Entry count per level, for the level toggles. */
  readonly counts: ReadonlyMap<LogLevel, number>;
  /** The current filter. */
  readonly filter: LogFilter;
  /** Replaces the filter. */
  readonly setFilter: (filter: LogFilter) => void;
  /** Show / hide one level; `solo` shows only that level (or everything, when it already is the only one). */
  readonly toggleLevel: (level: LogLevel, solo?: boolean) => void;
  /** The filter's error message when its `/regex/` does not compile. */
  readonly filterError: string | undefined;
  /** The current search query. */
  readonly search: string;
  /** Replaces the search query. */
  readonly setSearch: (search: string) => void;
  /** The search's error message when its `/regex/` does not compile. */
  readonly searchError: string | undefined;
  /** Positions (into `visible`) of the search hits. */
  readonly hits: Int32Array;
  /** Index into `hits` of the current hit, -1 when none. */
  readonly activeHit: number;
  /** Moves to the next (1) or previous (-1) search hit, switching follow off and scrolling it into view. */
  readonly stepHit: (direction: 1 | -1) => void;
  /** Whether entries stream from a `LogSource`; follow tail and "Jump to latest" only mean something then. */
  readonly live: boolean;
  /** Whether the list follows the newest entry. */
  readonly follow: boolean;
  /** Turns follow tail on or off. */
  readonly setFollow: (follow: boolean) => void;
  /** Visible entries that arrived since follow was switched off. */
  readonly newCount: number;
  /** Whether the list is scrolled to its end (or does not scroll at all). */
  readonly atBottom: boolean;
  /**
   * The list reports its scroll position here.
   * @internal
   */
  readonly setAtBottom: (atBottom: boolean) => void;
  /** Whether long messages wrap. */
  readonly wrap: boolean;
  /** Turns line wrapping on or off. */
  readonly setWrap: (wrap: boolean) => void;
  /** The current timestamp mode. */
  readonly timeMode: LogTimeMode;
  /** Switches the timestamp mode. */
  readonly setTimeMode: (mode: LogTimeMode) => void;
  /** Base time for relative timestamps (the first entry's). */
  readonly timeBase: number;
  /** Ids of the entries whose JSON fields are expanded. */
  readonly expanded: ReadonlySet<number>;
  /** Expands or collapses one entry's fields, by entry id. */
  readonly toggleExpanded: (id: number) => void;
  /** Px height of one text line. */
  readonly lineHeight: number;
  /** Copy an entry's raw line through the `copy` adapter; resolves false when the adapter reported failure. */
  readonly copyEntry: (entry: LogEntry) => Promise<boolean>;
  /** The time formatter in use (the `formatTime` option, or {@link formatLogTime}). */
  readonly formatTime: LogTimeFormatter;
  /** Sends the visible lines to the `download` adapter as a text file. */
  readonly exportVisible: () => void;
  /** Scroll the list so visible position `position` is in view. */
  readonly scrollToPosition: (position: number) => void;
  /**
   * The list registers itself here.
   * @internal
   */
  readonly listHandle: {
    current: LogListHandle | null;
  };
}
/** All the state a log view needs. Hand the result to `<LogView.Root viewer={…}>`. */
export declare function useLogViewer(options?: UseLogViewerOptions): LogViewerState;
/** The viewer from the nearest `LogView.Root`. */
export declare function useLogViewerContext(): LogViewerState;
/** What a row (and its parts) knows about itself. */
export interface LogRowState {
  /** The log entry this row shows. */
  readonly entry: LogEntry;
  /** Position in the visible list. */
  readonly position: number;
  /** Whether the entry's JSON fields are expanded. */
  readonly expanded: boolean;
  /** Whether the entry has fields to expand. */
  readonly expandable: boolean;
  /** Whether the message matches the search. */
  readonly hit: boolean;
  /** Whether this row holds the current search hit. */
  readonly activeHit: boolean;
  /** Lines the message takes (1 unless wrapped). */
  readonly messageLines: number;
  /** The expanded detail lines (empty when collapsed). */
  readonly detail: readonly LogDetailLine[];
}
/** The row from the nearest `LogView.Row`. */
export declare function useLogRow(): LogRowState;
type DivProps = HTMLAttributes<HTMLDivElement>;
type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;
type InputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">;
export interface LogViewRootProps extends DivProps {
  /** The viewer state from {@link useLogViewer}, shared with every part inside. */
  readonly viewer: LogViewerState;
}
/** Root of the headless log viewer: provides the `useLogViewer` state to the parts and marks follow and wrap with data attributes. */
declare function Root({ viewer, ...props }: LogViewRootProps): import("react/jsx-runtime").JSX.Element;
/** The log viewer's toolbar: a `role="toolbar"` box for the level toggles, filter, search and view toggles. */
declare function Toolbar(props: DivProps): import("react/jsx-runtime").JSX.Element;
export interface LogLevelToggleRenderProps {
  /** The level this toggle shows or hides. */
  readonly level: LogLevel;
  /** The level's label (its spec label, or the name in capitals). */
  readonly label: string;
  /** How many entries have this level. */
  readonly count: number;
  /** Whether the level is shown. */
  readonly active: boolean;
}
export interface LogViewLevelToggleProps extends ButtonProps {
  /** The level to show or hide. */
  readonly level: LogLevel;
  /** Renders the button's content from the toggle state; when unset, the label and count. */
  readonly children?: (state: LogLevelToggleRenderProps) => ReactNode;
}
/** Show / hide one level. Alt- or ⌘-click shows only that level. */
declare function LevelToggle({ level, children, onClick, ...props }: LogViewLevelToggleProps): import("react/jsx-runtime").JSX.Element;
/** The filter box: hides lines that do not match its text or `/regex/`, and marks a broken regex invalid. */
declare function Filter(props: InputProps): import("react/jsx-runtime").JSX.Element;
/** The search box: Enter = next hit, Shift+Enter = previous, Escape clears. */
declare function Search({ onKeyDown, ...props }: InputProps): import("react/jsx-runtime").JSX.Element;
export interface LogViewSearchCountProps extends Omit<DivProps, "children"> {
  /** Renders the count from the current hit and the total; when unset, "n of m" or "No hits". */
  readonly children?: (state: {
    readonly current: number;
    readonly total: number;
  }) => ReactNode;
}
/** `n of m` for the search box. */
declare function SearchCount({ children, ...props }: LogViewSearchCountProps): import("react/jsx-runtime").JSX.Element | null;
export interface LogViewSearchStepProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick"> {
  /** Which way to step: 1 for the next hit, -1 for the previous. */
  readonly direction: 1 | -1;
}
/** A button that steps to the next or previous search hit; disabled when there are none. */
declare function SearchStep({ direction, children, ...props }: LogViewSearchStepProps): import("react/jsx-runtime").JSX.Element;
export interface LogViewToggleProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children"> {
  /** The button's content, or a function of whether the toggle is on. */
  readonly children?: ReactNode | ((on: boolean) => ReactNode);
}
/** A pressed-state button that turns line wrapping on and off. */
declare function WrapToggle({ children, ...props }: LogViewToggleProps): import("react/jsx-runtime").JSX.Element;
/** A pressed-state button that switches timestamps between absolute and relative. */
declare function TimeToggle({ children, ...props }: LogViewToggleProps): import("react/jsx-runtime").JSX.Element;
/** Follow tail on / off. */
declare function FollowButton({ children, ...props }: LogViewToggleProps): import("react/jsx-runtime").JSX.Element;
export interface LogViewJumpToLatestProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children"> {
  /** Renders the pill's content from the number of new entries; when unset, "Jump to latest (N new)". */
  readonly children?: (newCount: number) => ReactNode;
}
/** The "Jump to latest (N new)" pill; renders only while follow is off and there is something below the fold. */
declare function JumpToLatest({ children, ...props }: LogViewJumpToLatestProps): import("react/jsx-runtime").JSX.Element | null;
/** A button that exports the visible lines as a text file; disabled when nothing is visible. */
declare function ExportButton({ children, ...props }: ButtonHTMLAttributes<HTMLButtonElement>): import("react/jsx-runtime").JSX.Element;
export interface LogStatusRenderProps {
  /** Number of entries the filter keeps. */
  readonly visible: number;
  /** Number of entries kept in all. */
  readonly total: number;
  /** Ms the last filter pass took. */
  readonly filterMs: number;
  /** Whether follow tail is on. */
  readonly following: boolean;
  /** Whether a live source feeds the viewer (a static list has nothing to follow). */
  readonly live: boolean;
}
export interface LogViewStatusProps extends Omit<DivProps, "children"> {
  /** Renders the status from the counts and state; when unset, "N of M lines". */
  readonly children?: (state: LogStatusRenderProps) => ReactNode;
}
/** The status line (`role="status"`): visible and total line counts, or your own render. */
declare function Status({ children, ...props }: LogViewStatusProps): import("react/jsx-runtime").JSX.Element;
export interface LogRowRenderProps extends LogRowState {
  /** Style the row MUST carry (its computed height). */
  readonly style: {
    readonly height: number;
  };
}
export interface LogViewListProps extends Omit<DivProps, "children"> {
  /** Render one row; defaults to `<LogView.Row />` with the default parts. Wrap your markup in `LogView.Row` to keep row state. */
  readonly renderRow?: (row: LogRowRenderProps) => ReactNode;
  /**
   * Characters the row spends before the message (gutter, time, level, source), for wrap maths.
   * @default 0
   */
  readonly wrapIndent?: number;
  /** Props for the inner content box (the tall one). */
  readonly contentProps?: DivProps;
  /** Shown when nothing is visible. */
  readonly empty?: ReactNode;
}
/** The virtualised list of visible entries: renders only the rows on screen, works out wrapped heights, and follows the tail while follow is on. */
declare function List({ renderRow, wrapIndent, contentProps, empty, onScroll, style, ...props }: LogViewListProps): import("react/jsx-runtime").JSX.Element;
export interface LogViewRowProps extends DivProps {
  /** Custom row content; defaults to Line (Expander, Time, Level, Source, Message, Copy) + Detail. */
  readonly children?: ReactNode;
}
/** One row. Must be rendered by `LogView.List` (directly or through `renderRow`), which supplies its state. */
declare function Row({ children, style, ...props }: LogViewRowProps): import("react/jsx-runtime").JSX.Element;
/** The row's first (message) line box. */
declare function Line({ style, ...props }: DivProps): import("react/jsx-runtime").JSX.Element;
/** The chevron that expands a JSON row's fields; renders an inert spacer for rows without fields. */
declare function Expander({ children, ...props }: LogViewToggleProps): import("react/jsx-runtime").JSX.Element;
/** A row's timestamp as a `<time>` element, formatted with the viewer's time formatter and mode. */
declare function Time(props: HTMLAttributes<HTMLSpanElement>): import("react/jsx-runtime").JSX.Element;
/** A row's level label, with `data-log-level` for colouring. */
declare function Level(props: HTMLAttributes<HTMLSpanElement>): import("react/jsx-runtime").JSX.Element;
/** A row's source (logger or service name); empty when the entry has none. */
declare function Source(props: HTMLAttributes<HTMLSpanElement>): import("react/jsx-runtime").JSX.Element;
export interface LogViewMessageProps extends HTMLAttributes<HTMLSpanElement> {
  /** Class for each search-hit `<mark>`. */
  readonly markClassName?: string;
}
/** The message, with search hits wrapped in `<mark data-log-hit>` (the active row's carry `data-active`). */
declare function Message({ markClassName, ...props }: LogViewMessageProps): import("react/jsx-runtime").JSX.Element;
/** A button that copies the row's raw line and shows "Copied" for a moment. */
declare function CopyButton({ children, ...props }: LogViewToggleProps): import("react/jsx-runtime").JSX.Element;
export interface LogViewDetailProps extends Omit<DivProps, "children"> {
  /** Render one detail line; defaults to `key: value` with `data-kind` on the value for colouring. */
  readonly renderLine?: (line: LogDetailLine, index: number) => ReactNode;
  /**
   * Px of indentation per nesting level.
   * @default 16
   */
  readonly indent?: number;
}
/** The expanded JSON fields, one line per leaf or bracket. Renders nothing when collapsed. */
declare function Detail({ renderLine, indent, ...props }: LogViewDetailProps): import("react/jsx-runtime").JSX.Element | null;
/** Headless log viewer parts. Compose them inside `<LogView.Root viewer={useLogViewer(…)}>`. */
export declare const LogView: {
  readonly Root: typeof Root;
  readonly Toolbar: typeof Toolbar;
  readonly LevelToggle: typeof LevelToggle;
  readonly Filter: typeof Filter;
  readonly Search: typeof Search;
  readonly SearchCount: typeof SearchCount;
  readonly SearchStep: typeof SearchStep;
  readonly WrapToggle: typeof WrapToggle;
  readonly TimeToggle: typeof TimeToggle;
  readonly FollowButton: typeof FollowButton;
  readonly JumpToLatest: typeof JumpToLatest;
  readonly ExportButton: typeof ExportButton;
  readonly Status: typeof Status;
  readonly List: typeof List;
  readonly Row: typeof Row;
  readonly Line: typeof Line;
  readonly Expander: typeof Expander;
  readonly Time: typeof Time;
  readonly Level: typeof Level;
  readonly Source: typeof Source;
  readonly Message: typeof Message;
  readonly CopyButton: typeof CopyButton;
  readonly Detail: typeof Detail;
};
//#endregion
export {};