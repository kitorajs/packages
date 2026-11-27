import { DiffAlgorithm, DiffGapRow, DiffLine, DiffLinesResult, DiffRow, DiffTokenizer, DiffViewMode, DiffWordSegment } from "../core/diff.js";
import { HTMLAttributes, ReactNode } from "react";
//#region src/react/diff-viewer.d.ts
/** Options for {@link useDiff}: the two texts, the layout and gap state (each controlled or uncontrolled) and how lines and words are compared. */
export interface UseDiffOptions {
  /** The old text (left side, `-` lines). */
  readonly oldText: string;
  /** The new text (right side, `+` lines). */
  readonly newText: string;
  /** Controlled layout. */
  readonly mode?: DiffViewMode;
  /** Uncontrolled initial layout; when unset, `"unified"`. */
  readonly defaultMode?: DiffViewMode;
  /** Called when the layout changes, with the new mode. */
  readonly onModeChange?: (mode: DiffViewMode) => void;
  /** Context lines around each change (default 3). */
  readonly context?: number;
  /** Controlled expanded gap ids (or "all"). */
  readonly expanded?: ReadonlySet<string> | "all";
  /** Uncontrolled initial expanded gap ids (or "all"); when unset, every gap starts collapsed. */
  readonly defaultExpanded?: ReadonlySet<string> | "all";
  /** Called when a gap is expanded or collapsed, with the new expanded set (or "all"). */
  readonly onExpandedChange?: (expanded: ReadonlySet<string> | "all") => void;
  /** Line diff algorithm (default Myers). */
  readonly algorithm?: DiffAlgorithm;
  /** Word tokenizer for intra-line highlights (default words / whitespace / punctuation). */
  readonly tokenizer?: DiffTokenizer;
  /** Normalise lines before comparing (e.g. `(l) => l.trim()` to ignore indentation). */
  readonly lineKey?: (line: string) => string;
  /** Intra-line word highlighting (default true). */
  readonly wordDiff?: boolean;
}
export interface DiffState {
  /** The line diff of the two texts, with stats and compute time. */
  readonly result: DiffLinesResult;
  /** The rows of the current layout: hunk headers, collapsed gaps and lines or pairs. */
  readonly rows: readonly DiffRow[];
  /** The current layout. */
  readonly mode: DiffViewMode;
  /** Switches the layout. */
  readonly setMode: (mode: DiffViewMode) => void;
  /** The expanded gap ids, or "all". */
  readonly expanded: ReadonlySet<string> | "all";
  /** Expands a collapsed gap, or collapses it again. */
  readonly toggleGap: (gapId: string) => void;
  /** Expands every gap, showing the whole file. */
  readonly expandAll: () => void;
  /** Collapses every gap. */
  readonly collapseAll: () => void;
  /** Whether any collapsed gap is left. */
  readonly hasGaps: boolean;
  /** The word segments of one line (whole line when it has no pair or word diff is off). Memoised per pair. */
  readonly segmentsOf: (line: DiffLine) => readonly DiffWordSegment[];
  /** Whether intra-line word highlighting is on. */
  readonly wordDiff: boolean;
}
/** The line diff of two texts plus the view state a diff viewer needs. */
export declare function useDiff(options: UseDiffOptions): DiffState;
/** The diff state of the enclosing `DiffView.Root`. */
export declare function useDiffContext(): DiffState;
type DivProps = Omit<HTMLAttributes<HTMLDivElement>, "children">;
interface DiffRootProps extends DivProps {
  /** The diff state from {@link useDiff}, shared with every part inside. */
  readonly diff: DiffState;
  /** The diff parts (`DiffView.Header`, `DiffView.List` and your own markup). */
  readonly children: ReactNode;
}
/** Root of the headless diff: provides the `useDiff` state to the parts and marks the region with the current layout. */
declare function Root({ diff, children, ...rest }: DiffRootProps): import("react/jsx-runtime").JSX.Element;
interface DiffHeaderProps extends DivProps {
  /** Render prop with the stats and timing, or plain children. */
  readonly children?: ReactNode | ((info: {
    readonly added: number;
    readonly removed: number;
    readonly ms: number;
    readonly mode: DiffViewMode;
  }) => ReactNode);
}
/** The diff's header bar; a render-prop child gets the added and removed counts, the compute time and the layout. */
declare function Header({ children, ...rest }: DiffHeaderProps): import("react/jsx-runtime").JSX.Element;
/** Fixed row height default, px. */
export declare const DIFF_ROW_HEIGHT = 20;
interface DiffListProps extends DivProps {
  /**
   * Row height in px (every row has the same height).
   * @default 20
   */
  readonly rowHeight?: number;
  /** Renders one row; it gets the row and its index. */
  readonly children: (row: DiffRow, index: number) => ReactNode;
  /** Class of the inner content box (full content height). */
  readonly contentClassName?: string;
}
/** The virtualised scroller: only the visible rows (plus overscan) are in the DOM. */
declare function List({ rowHeight, children, contentClassName, ...rest }: DiffListProps): import("react/jsx-runtime").JSX.Element;
interface DiffRowProps extends DivProps {
  /** The row to render. */
  readonly row: DiffRow;
  /** The row's position in the list (for `aria-rowindex`). */
  readonly index: number;
  /** The row's content: gutters and cells, or the hunk or gap content. */
  readonly children?: ReactNode;
  /**
   * Row height in px.
   * @default 20
   */
  readonly rowHeight?: number;
}
/**
 * One row: `data-kind` (hunk, gap, line, pair) and `data-type` (context, add, del, change). For
 * hunk and gap rows the children are wrapped in one spanning `role="cell"` (`data-diff-part="span"`),
 * so the table semantics hold whatever markup you put inside.
 */
declare function Row({ row, index, children, rowHeight, style, ...rest }: DiffRowProps): import("react/jsx-runtime").JSX.Element;
interface DiffGutterProps extends DivProps {
  /** The line whose number to show, or `null` for a side the line does not exist on. */
  readonly line: DiffLine | null;
  /** Which side's line number to show. */
  readonly side: "old" | "new";
}
/** A line number cell (`data-side`, `data-type`); empty for the side a line does not exist on. */
declare function Gutter({ line, side, ...rest }: DiffGutterProps): import("react/jsx-runtime").JSX.Element;
interface DiffCellProps extends DivProps {
  /** The line to render, or `null` for an empty side of a split pair. */
  readonly line: DiffLine | null;
  /** The slot for syntax highlighting: renders one word segment (default a `WordSpan`). */
  readonly renderToken?: (segment: DiffWordSegment, line: DiffLine, index: number) => ReactNode;
  /** Replace the whole line's content (overrides `renderToken`). */
  readonly renderLine?: (line: DiffLine, segments: readonly DiffWordSegment[]) => ReactNode;
  /** Class for changed word spans in the default renderer. */
  readonly changedClassName?: string;
}
/** The text of a line, split into word segments so changed words can be highlighted. */
declare function Cell({ line, renderToken, renderLine, changedClassName, ...rest }: DiffCellProps): import("react/jsx-runtime").JSX.Element;
interface DiffWordSpanProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The run of text to render. */
  readonly segment: DiffWordSegment;
}
/** One run of text; `data-changed` marks the words that differ from the paired line. */
declare function WordSpan({ segment, ...rest }: DiffWordSpanProps): import("react/jsx-runtime").JSX.Element;
interface DiffGapProps extends Omit<HTMLAttributes<HTMLButtonElement>, "children" | "onClick"> {
  /** The collapsed gap row to expand. */
  readonly row: DiffGapRow;
  /** The button's content, or a function of the gap row; when unset, "⋯ N unchanged lines". */
  readonly children?: ReactNode | ((row: DiffGapRow) => ReactNode);
}
/** The expand button of a collapsed unchanged region. */
declare function Gap({ row, children, ...rest }: DiffGapProps): import("react/jsx-runtime").JSX.Element;
/** Headless text diff parts. Compose them inside `DiffView.Root diff={useDiff(…)}`. */
export declare const DiffView: {
  Root: typeof Root;
  Header: typeof Header;
  List: typeof List;
  Rows: typeof List;
  Row: typeof Row;
  Gutter: typeof Gutter;
  Cell: typeof Cell;
  WordSpan: typeof WordSpan;
  Gap: typeof Gap;
};
//#endregion
export {};