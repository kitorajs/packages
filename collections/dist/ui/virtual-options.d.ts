import { CollectionRow } from "../core/model.js";
import "../core/index.js";
import { ReactNode } from "react";
//#region src/ui/virtual-options.d.ts
/** `virtualized` on a picker: `true`, or the row height (px, default 28: the kit's compact row; 6 rows above and below the view are mounted too). */
export type VirtualizedOption = boolean | {
  readonly rowHeight?: number;
};
/** The kit's compact row (`min-h-7`). */
export declare const VIRTUAL_ROW_HEIGHT = 28;
/** A picker's virtual window settings, from its `virtualized` prop. */
export interface VirtualConfig {
  /** Height of every row in px. */
  readonly rowHeight: number;
}
/** The `virtualized` prop as a config, or null when off. */
export declare function virtualConfig(option: VirtualizedOption | undefined): VirtualConfig | null;
/** The highlighted option (its index in the root's `items`) and what moved it there. */
export interface VirtualHighlight {
  readonly index: number;
  readonly reason: "keyboard" | "pointer" | "none";
}
/** Root state for the window: the highlight the root's `onItemHighlighted` reports, forgotten when the popup closes (the primitives forget theirs then). */
export declare function useVirtualHighlight(enabled: boolean, open: boolean): {
  readonly highlight: VirtualHighlight | null;
  readonly onHighlight: (details: {
    readonly reason: VirtualHighlight["reason"];
    readonly index: number;
  }) => void;
};
export interface VirtualRowsProps<T> {
  /** Every row of the list (headings and options) in document order. */
  readonly rows: readonly CollectionRow<T>[];
  /** The window's row height. */
  readonly config: VirtualConfig;
  /** The highlighted option, kept mounted while the list is scrolled away from it. */
  readonly highlight: VirtualHighlight | null;
  /** Draws one mounted row (a heading or an option) at `rowHeight`. */
  readonly renderRow: (row: CollectionRow<T>, position: number) => ReactNode;
}
/** What a picker's option parts are handed to draw a window: the row height and the highlight to keep mounted. */
export interface VirtualListing {
  readonly config: VirtualConfig;
  readonly highlight: VirtualHighlight | null;
}
/** The size of one virtual row: the height, and as the least height too (a coarse pointer's taller rows would break the fixed layout; give `rowHeight: 44`). */
export declare function rowSize(config: VirtualConfig): {
  readonly height: number;
  readonly minHeight: number;
};
/**
 * A section heading in a window: a plain row (`role="presentation"`, as in the Listbox's window), with a rule above it where the full list draws a
 * separator. An unlabelled section's heading is only the rule.
 */
export declare function VirtualHeading({ label, first, config }: {
  /** The section's label; an unlabelled section draws only the rule. */
  readonly label: ReactNode;
  /** Whether this is the first section (no rule above it). */
  readonly first: boolean;
  /** The window's row height. */
  readonly config: VirtualConfig;
}): import("react/jsx-runtime").JSX.Element;
/** The mounted window of `rows` inside the listbox it is rendered in (the listbox is the scroller). */
export declare function VirtualRows<T>({ rows, config, highlight, renderRow }: VirtualRowsProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion