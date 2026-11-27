import { Orientation } from "../core/vocabulary.js";
import { PaneConstraints } from "../core/types.js";
import { CSSProperties, ReactNode } from "react";
//#region src/react/split-view.d.ts
/** Width of the visible divider between panes, px; the hit area is wider (see `SASH_HIT_PX` in the stylesheet). */
export declare const SASH_PX = 1;
/** Keyboard step for arrow keys, px. */
export declare const SASH_KEY_STEP_PX = 10;
/** Keyboard step for Shift+arrow, px. */
export declare const SASH_PAGE_STEP_PX = 50;
/** What a commit reports: new fractions, collapsed flags, and the container px they were committed at. */
export interface SplitChange {
  readonly sizes: readonly number[];
  readonly collapsed: readonly boolean[];
  readonly basisPx: number;
}
export interface SplitViewProps {
  /** `horizontal` lays the panes out as a row, `vertical` as a column. */
  readonly orientation: Orientation;
  /** One pane per child, in order. */
  readonly children: ReactNode;
  /** Controlled fractions, one per pane (DK5); pair with `onSizesChange`. */
  readonly sizes?: readonly number[];
  /** Uncontrolled starting fractions; default equal shares. */
  readonly defaultSizes?: readonly number[];
  /** Controlled collapsed flags (DK6). */
  readonly collapsed?: readonly boolean[];
  /** Uncontrolled starting collapsed flags, one per pane. */
  readonly defaultCollapsed?: readonly boolean[];
  /**
   * Per-pane px min / max, priority, collapsible, collapsed size (DK4, DK7, DK9).
   * @default []
   */
  readonly panes?: readonly (PaneConstraints | undefined)[];
  /** The container px the sizes were committed at; default the first measured size (DK9). */
  readonly basisPx?: number;
  /** Called once per finished drag, key press or double-click, never per pointer move. */
  readonly onSizesChange?: (change: SplitChange) => void;
  /**
   * Accessible name of each pane, for the separators' labels ("Resize Explorer").
   * @default []
   */
  readonly paneLabels?: readonly string[];
  /** DOM ids of the panes' content, for each separator's `aria-controls` (DK101); default generated. */
  readonly paneIds?: readonly string[];
  /**
   * Show only pane `only` at full size (DK44: the dock's maximise). The other
   * panes stay mounted but `display: none`, and no sash renders, so maximising
   * and restoring never remount anything (a drag that starts while maximised
   * keeps its source element, DK136).
   */
  readonly only?: number;
  /** Extra class names for the split's root element. */
  readonly className?: string;
  /** Inline styles for the split's root element. */
  readonly style?: CSSProperties;
}
/** A resizable row or column of panes with keyboard-operable sashes, min / max and collapse; the dock lays out its splits with it, and it works on its own. */
export declare function SplitView({ orientation, children, sizes, defaultSizes, collapsed, defaultCollapsed, panes, basisPx, onSizesChange, paneLabels, paneIds, only, className, style }: SplitViewProps): import("react/jsx-runtime").JSX.Element;
//#endregion