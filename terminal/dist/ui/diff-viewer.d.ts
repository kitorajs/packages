import { DiffLine, DiffRow, DiffWordSegment } from "../core/diff.js";
import { UseDiffOptions } from "../react/diff-viewer.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/diff-viewer.d.ts
/** Per-part classes of the preset. */
export interface DiffViewerClassNames {
  readonly root?: string;
  readonly header?: string;
  readonly list?: string;
  readonly row?: string;
  readonly gutter?: string;
  readonly cell?: string;
  readonly changedWord?: string;
  readonly hunk?: string;
  readonly gap?: string;
}
export interface DiffViewerProps extends UseDiffOptions {
  /** File name shown in the header (one name, or `old → new` when they differ). */
  readonly fileName?: string;
  /** The old file's name, when it differs from `fileName`; the header then shows `old → new`. */
  readonly oldFileName?: string;
  /** Classes for the root element. */
  readonly className?: string;
  /**
   * Classes for each part of the preset (header, rows, gutters, word highlights).
   * @default {}
   */
  readonly classNames?: DiffViewerClassNames;
  /** Hide the header bar. */
  readonly hideHeader?: boolean;
  /** Show the compute time in the header. */
  readonly showTiming?: boolean;
  /** Extra header content (right side, before the mode toggle). */
  readonly actions?: ReactNode;
  /** Syntax-highlighting slot: render one word segment of a line. */
  readonly renderToken?: (segment: DiffWordSegment, line: DiffLine, index: number) => ReactNode;
  /** Replace a line's content entirely. */
  readonly renderLine?: (line: DiffLine, segments: readonly DiffWordSegment[]) => ReactNode;
  /**
   * Row height in px; every row is exactly this tall so long diffs stay virtual.
   * @default 20
   */
  readonly rowHeight?: number;
}
/** Row background per line type; the word highlight sits on top of it. */
export declare const DIFF_TONE: {
  readonly add: "bg-emerald-500/10 dark:bg-emerald-400/10";
  readonly del: "bg-rose-500/10 dark:bg-rose-400/10";
  readonly addGutter: "bg-emerald-500/15 text-emerald-800 dark:bg-emerald-400/15 dark:text-emerald-300";
  readonly delGutter: "bg-rose-500/15 text-rose-800 dark:bg-rose-400/15 dark:text-rose-300";
  readonly addWord: "rounded-[2px] bg-emerald-500/30 dark:bg-emerald-400/30";
  readonly delWord: "rounded-[2px] bg-rose-500/30 dark:bg-rose-400/30";
  readonly empty: "bg-muted/40";
};
/** The `Unified | Split` segmented toggle, reading and writing the enclosing diff's mode. */
export declare function DiffModeToggle({ className }: {
  /** Classes for the toggle group. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** "+12 −4" in tabular figures. */
export declare function DiffStatsBadge({ added, removed, className }: {
  /** Number of added lines. */
  readonly added: number;
  /** Number of removed lines. */
  readonly removed: number;
  /** Classes for the badge. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The width of a line-number gutter that fits the larger file's last line number (min 3 digits) plus padding. */
export declare function diffGutterWidth(oldLineCount: number, newLineCount: number): string;
export interface DiffViewerRowProps extends Pick<DiffViewerProps, "classNames" | "renderToken" | "renderLine" | "rowHeight"> {
  /** The row to render (one of `useDiff`'s rows). */
  readonly row: DiffRow;
  /** The row's position in the list. */
  readonly index: number;
  /** CSS width of each line-number gutter (see {@link diffGutterWidth}). */
  readonly gutterWidth: string;
}
/** The preset's row (hunk header, collapsed gap, unified line or split pair), for a `DiffView.List` of your own. */
export declare function DiffViewerRow({ row, index, gutterWidth, classNames: cls, renderToken, renderLine, rowHeight }: DiffViewerRowProps): import("react/jsx-runtime").JSX.Element;
/** The styled diff viewer: header (file, +/− stats, timing, expand all, layout toggle) over a virtualised list. */
export declare function DiffViewer(props: DiffViewerProps): import("react/jsx-runtime").JSX.Element;
//#endregion