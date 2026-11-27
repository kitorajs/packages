import { HistoryEntry, HistorySource } from "../core/history.js";
import { ReactNode } from "react";
//#region src/ui/history.d.ts
/** Row states. Canonical list. */
export declare const HISTORY_ROW_STATES: {
  readonly applied: "applied";
  readonly current: "current";
  readonly undone: "undone";
};
/** A history row's state: `applied`, `current` (the last applied step) or `undone`. */
export type HistoryRowState = (typeof HISTORY_ROW_STATES)[keyof typeof HISTORY_ROW_STATES];
/** A row's state from its position and the applied count. */
export declare function rowState(position: number, index: number): HistoryRowState;
/** Props of {@link HistoryControls}. */
export interface HistoryControlsProps {
  /** The history the buttons undo and redo. */
  readonly source: HistorySource;
  /** Accessible names (default "Undo" / "Redo"). */
  readonly labels?: {
    readonly undo?: string;
    readonly redo?: string;
  };
  /** Replace the icons. */
  readonly icons?: {
    readonly undo?: ReactNode;
    readonly redo?: ReactNode;
  };
  /** Class on the buttons' wrapper. */
  readonly className?: string;
  /** `undo` and `redo` style each button. */
  readonly classNames?: {
    readonly undo?: string;
    readonly redo?: string;
  };
}
/** Undo and Redo buttons with their shortcuts in the tooltip. */
export declare function HistoryControls({ source, labels, icons, className, classNames }: HistoryControlsProps): import("react/jsx-runtime").JSX.Element;
/** A range input over the history: drag to scrub through time. */
export declare function HistoryScrubber({ source, className }: {
  /** The history to scrub through. */
  readonly source: HistorySource;
  /** Class on the range input. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Default "12:04:31" timestamp (24-hour, compact). */
export declare function formatClock(at: number): string;
/** Props of {@link HistoryList}. */
export interface HistoryListProps {
  /** The history whose steps to list. */
  readonly source: HistorySource;
  /**
   * Formats a step's timestamp (epoch ms).
   * @default `formatClock`
   */
  readonly formatTime?: (at: number) => string;
  /** Replace a row's content (the button and its state stay). */
  readonly renderEntry?: (entry: HistoryEntry, state: HistoryRowState) => ReactNode;
  /**
   * Shown while there are no steps.
   * @default "Nothing to undo yet"
   */
  readonly emptyLabel?: string;
  /** Class on the list. */
  readonly className?: string;
  /** `row` styles each step's button. */
  readonly classNames?: {
    readonly row?: string;
  };
}
/** Every step, newest at the bottom; click one to travel to it. */
export declare function HistoryList({ source, formatTime, renderEntry, emptyLabel, className, classNames }: HistoryListProps): import("react/jsx-runtime").JSX.Element;
/** Props of {@link HistoryPanel}. */
export interface HistoryPanelProps {
  /** The history the panel shows and drives. */
  readonly source: HistorySource;
  /**
   * Heading text, also the panel's accessible name.
   * @default "History"
   */
  readonly title?: string;
  /** Formats a step's timestamp (passed to {@link HistoryList}, which defaults it to {@link formatClock}). */
  readonly formatTime?: (at: number) => string;
  /** Replace a row's content (passed to {@link HistoryList}). */
  readonly renderEntry?: HistoryListProps["renderEntry"];
  /** Shown while there are no steps (passed to {@link HistoryList}). */
  readonly emptyLabel?: string;
  /**
   * Whether to hide the scrubber row.
   * @default false
   */
  readonly hideScrubber?: boolean;
  /** Class on the panel. */
  readonly className?: string;
  /** Classes for each part: `header`, `title`, `count`, `controls`, `scrubber`, `list` and each `row`. */
  readonly classNames?: {
    readonly header?: string;
    readonly title?: string;
    readonly count?: string;
    readonly controls?: string;
    readonly scrubber?: string;
    readonly list?: string;
    readonly row?: string;
  };
}
/** The preset: header with Undo / Redo and a step count, the scrubber, and the step list. Built only from the parts above. */
export declare function HistoryPanel({ source, title, formatTime, renderEntry, emptyLabel, hideScrubber, className, classNames }: HistoryPanelProps): import("react/jsx-runtime").JSX.Element;
//#endregion