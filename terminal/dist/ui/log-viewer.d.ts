import { LogRowRenderProps, LogViewerState, UseLogViewerOptions } from "../react/log-viewer.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/log-viewer.d.ts
/** Per-level colours: `text` for the level label and toggle, `row` for a row tint. */
export interface LogLevelStyle {
  readonly text: string;
  readonly toggle: string;
  readonly row?: string;
}
/** Default level colours, light and dark. Merge your own through `levelClassNames`. */
export declare const LOG_LEVEL_STYLES: {
  readonly [level: string]: LogLevelStyle;
};
/** Slots `classNames` can restyle. */
export type LogViewerSlot = "root" | "toolbar" | "levelToggle" | "filter" | "search" | "button" | "list" | "row" | "time" | "level" | "source" | "message" | "detail" | "status" | "jump";
/**
 * Characters a styled row spends before its message: expander 2ch, time 12ch, level 5ch, source
 * 10ch, plus the gaps and side padding. The wrap maths subtracts this from the list width.
 */
export declare const LOG_VIEWER_WRAP_INDENT = 36;
export interface LogViewerProps extends UseLogViewerOptions {
  /** Use your own `useLogViewer` result (state lifted out); the hook options above are then ignored. */
  readonly viewer?: LogViewerState;
  /** Classes for the root element. */
  readonly className?: string;
  /** Classes for each part of the preset, by slot (toolbar, row, time, level, message and so on). */
  readonly classNames?: Partial<Record<LogViewerSlot, string>>;
  /** Extra / replacement level colours. */
  readonly levelClassNames?: {
    readonly [level: string]: LogLevelStyle;
  };
  /** Hide the toolbar or the status line. */
  readonly toolbar?: boolean;
  /** Whether to show the status line; `false` hides it. */
  readonly status?: boolean;
  /** Slot at the toolbar's start (a title, a source picker). */
  readonly toolbarStart?: ReactNode;
  /** Slot at the toolbar's end, before the view toggles. */
  readonly toolbarEnd?: ReactNode;
  /** Slot at the status line's end (counts, timings, a connection state). */
  readonly statusEnd?: ReactNode;
  /** Replace the default row (wrap your markup in `LogView.Row`). */
  readonly renderRow?: (row: LogRowRenderProps) => ReactNode;
  /** Shown when no line is visible. */
  readonly empty?: ReactNode;
}
/** The styled log viewer. Pass hook options (entries / lines / source…) or a `viewer` from `useLogViewer`. */
export declare function LogViewer(props: LogViewerProps): import("react/jsx-runtime").JSX.Element;
export interface LogViewerRowProps {
  /** The row to render, as `LogView.List` hands it to `renderRow`. */
  readonly row: LogRowRenderProps;
  /** Classes for each part of the row, by slot. */
  readonly classNames?: LogViewerProps["classNames"];
  /** Extra or replacement level colours. */
  readonly levelClassNames?: LogViewerProps["levelClassNames"];
}
/** The preset's row; exported so a custom `renderRow` can wrap or tweak it. */
export declare function LogViewerRow({ row, classNames: cx, levelClassNames }: LogViewerRowProps): import("react/jsx-runtime").JSX.Element;
//#endregion