import { TreeDiffCounts, TreeDiffNode, TreeDiffOptions, TreeDiffParser, TreeDiffRow, TreeDiffValue } from "../core/tree-diff.js";
import { HTMLAttributes, ReactNode } from "react";
//#region src/react/tree-diff.d.ts
/** Both sides as text (parsed with `parser`) or as already-parsed values. */
export type TreeDiffInput = {
  readonly oldText: string;
  readonly newText: string;
} | {
  readonly oldValue: TreeDiffValue;
  readonly newValue: TreeDiffValue;
};
/** Options for {@link useTreeDiff}: the two sides, how they are parsed and matched, and the only-changes and expand state (each controlled or uncontrolled). */
export type UseTreeDiffOptions = TreeDiffInput & {
  /** Parser for text input (default JSON; `yamlTreeParser` for the YAML subset, or your own). */
  readonly parser?: TreeDiffParser;
  /** How array items are matched (see `TreeDiffOptions.arrayKey`). */
  readonly arrayKey?: TreeDiffOptions["arrayKey"];
  /** Whether id-matched array items whose order changed are reported as `moved`; when unset, the core's default (true). */
  readonly detectMoves?: boolean;
  /** Controlled only-changes filter. */
  readonly onlyChanges?: boolean;
  /** Uncontrolled initial only-changes filter; when unset, off. */
  readonly defaultOnlyChanges?: boolean;
  /** Called when the only-changes filter changes, with the new value. */
  readonly onOnlyChangesChange?: (value: boolean) => void;
  /** Controlled open node ids. */
  readonly expanded?: ReadonlySet<string>;
  /** Initial open ids; default: every container with a change inside. */
  readonly defaultExpanded?: ReadonlySet<string>;
  /** Called when a node is opened or closed, with the new set of open ids. */
  readonly onExpandedChange?: (expanded: ReadonlySet<string>) => void;
};
export interface TreeDiffState {
  /** The diff tree, or null when a side failed to parse. */
  readonly root: TreeDiffNode | null;
  /** Parse error of either side (`old: …` / `new: …`). */
  readonly error: string | null;
  /** The visible rows, depth first, honouring expand state and the only-changes filter. */
  readonly rows: readonly TreeDiffRow[];
  /** Changes in the whole tree, by kind. */
  readonly counts: TreeDiffCounts;
  /** The open node ids. */
  readonly expanded: ReadonlySet<string>;
  /** Opens a container node, or closes it again. */
  readonly toggle: (id: string) => void;
  /** Opens every container node. */
  readonly expandAll: () => void;
  /** Closes every node. */
  readonly collapseAll: () => void;
  /** Whether unchanged nodes are hidden. */
  readonly onlyChanges: boolean;
  /** Turns the only-changes filter on or off. */
  readonly setOnlyChanges: (value: boolean) => void;
  /** Ids of the changes next/prev step through, in document order. */
  readonly changeIds: readonly string[];
  /** The change (or row) the reader is on. */
  readonly activeId: string | null;
  /** Moves the reader to a row (or to none, with `null`). */
  readonly setActiveId: (id: string | null) => void;
  /** Position of `activeId` in `changeIds` (-1 when not on a change). */
  readonly changeIndex: number;
  /** Moves to the next change (wrapping to the first), opening its ancestors. */
  readonly next: () => void;
  /** Moves to the previous change (wrapping to the last), opening its ancestors. */
  readonly prev: () => void;
}
/** Structural diff of two documents plus the view state of an expandable tree. */
export declare function useTreeDiff(options: UseTreeDiffOptions): TreeDiffState;
/** The state of the enclosing `TreeDiffView.Root`. */
export declare function useTreeDiffContext(): TreeDiffState;
type DivProps = Omit<HTMLAttributes<HTMLDivElement>, "children">;
/** Root of the headless tree diff: provides the `useTreeDiff` state to the parts. */
declare function Root({ diff, children, ...rest }: DivProps & {
  /** The tree diff state from {@link useTreeDiff}, shared with every part inside. */
  readonly diff: TreeDiffState;
  /** The tree diff parts (`TreeDiffView.List` and your own markup). */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** Fixed row height default, px. */
export declare const TREE_DIFF_ROW_HEIGHT = 22;
interface TreeDiffListProps extends DivProps {
  /**
   * Row height in px (every row has the same height).
   * @default 22
   */
  readonly rowHeight?: number;
  /** Renders one visible row; it gets the row and its index. */
  readonly children: (row: TreeDiffRow, index: number) => ReactNode;
  /** Shown when there is nothing to list (no changes with only-changes on, or a parse error). */
  readonly empty?: ReactNode;
}
/**
 * The virtualised tree. Keys: ↑/↓ move (Home / End and PageUp / PageDown too, via `@kitora/keyboard/roving`), ←/→ collapse/expand, Enter toggles, n / p (or j / k) jump to
 * the next / previous change. The active row scrolls into view.
 */
declare function List({ rowHeight, children, empty, onKeyDown, onClick, ...rest }: TreeDiffListProps): import("react/jsx-runtime").JSX.Element;
/** DOM id of a row, derived from the node id so `aria-activedescendant` can point at it. */
export declare function treeRowDomId(nodeId: string): string;
interface TreeDiffRowProps extends DivProps {
  /** The row to render. */
  readonly row: TreeDiffRow;
  /** The row's position among the visible rows (for `aria-posinset`). */
  readonly index: number;
  /**
   * Row height in px.
   * @default 22
   */
  readonly rowHeight?: number;
  /** The row's content (toggle, key, value). */
  readonly children?: ReactNode;
}
/** One tree row: `data-status`, `data-active`, `data-depth`, aria level/expanded; a click activates it (handled by the list). */
declare function Row({ row, index, rowHeight, children, style, ...rest }: TreeDiffRowProps): import("react/jsx-runtime").JSX.Element;
interface TreeDiffToggleProps extends Omit<HTMLAttributes<HTMLButtonElement>, "children" | "onClick"> {
  /** The row whose node the button opens or closes. */
  readonly row: TreeDiffRow;
  /** The button's content, or a function of whether the node is open; when unset, ▾ or ▸. */
  readonly children?: ReactNode | ((expanded: boolean) => ReactNode);
}
/** The expand/collapse button of a container row; renders an inert placeholder for leaves (keeps alignment). */
declare function Toggle({ row, children, ...rest }: TreeDiffToggleProps): import("react/jsx-runtime").JSX.Element;
/** A row's key: the property name, or the array index (marked with `data-index`). */
declare function Key({ row, ...rest }: Omit<HTMLAttributes<HTMLSpanElement>, "children"> & {
  /** The row whose key to show. */
  readonly row: TreeDiffRow;
}): import("react/jsx-runtime").JSX.Element;
interface TreeDiffValueProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** The row whose value to show. */
  readonly row: TreeDiffRow;
  /**
   * Which side: old, new, or "auto" (the side that exists; new for unchanged).
   * @default "auto"
   */
  readonly side?: "old" | "new" | "auto";
  /** Formats a value (default: a one-line preview). */
  readonly format?: (value: TreeDiffValue | undefined, row: TreeDiffRow) => ReactNode;
}
/** A value preview with `data-side`; a changed row renders two of these, old → new. */
declare function ValueCell({ row, side, format, ...rest }: TreeDiffValueProps): import("react/jsx-runtime").JSX.Element;
interface TreeDiffCountsProps extends DivProps {
  /** Renders the counts; it gets the whole tree's change counts. */
  readonly children: (counts: TreeDiffCounts) => ReactNode;
}
/** The whole tree's change counts in a polite live region, rendered through a function child. */
declare function Counts({ children, ...rest }: TreeDiffCountsProps): import("react/jsx-runtime").JSX.Element;
/** Headless tree diff parts. Compose them inside `TreeDiffView.Root diff={useTreeDiff(…)}`. */
export declare const TreeDiffView: {
  Root: typeof Root;
  List: typeof List;
  Row: typeof Row;
  Toggle: typeof Toggle;
  Key: typeof Key;
  Value: typeof ValueCell;
  Counts: typeof Counts;
};
//#endregion
export {};