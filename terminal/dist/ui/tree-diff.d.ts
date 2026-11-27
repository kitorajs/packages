import { TreeDiffCounts, TreeDiffRow, TreeDiffStatus, TreeDiffValue } from "../core/tree-diff.js";
import { UseTreeDiffOptions } from "../react/tree-diff.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/tree-diff.d.ts
/** Per-part classes of the `TreeDiff` preset. */
export interface TreeDiffClassNames {
  readonly root?: string;
  readonly toolbar?: string;
  readonly list?: string;
  readonly row?: string;
  readonly key?: string;
  readonly value?: string;
}
export type TreeDiffProps = UseTreeDiffOptions & {
  /** Classes for the root element. */
  readonly className?: string;
  /**
   * Classes for each part of the preset (toolbar, list, rows, keys, values).
   * @default {}
   */
  readonly classNames?: TreeDiffClassNames;
  /** Toolbar title (e.g. the file name). */
  readonly title?: ReactNode;
  /** Whether to hide the toolbar. */
  readonly hideToolbar?: boolean;
  /** Extra toolbar content. */
  readonly actions?: ReactNode;
  /** Format a value preview (default: one-line JSON-ish preview). */
  readonly formatValue?: (value: TreeDiffValue | undefined, row: TreeDiffRow) => ReactNode;
  /** Row height in px; every row is exactly this tall. When unset, {@link TREE_DIFF_ROW_HEIGHT} (22). */
  readonly rowHeight?: number;
};
/** Status colours shared by rows, badges and the legend. */
export declare const TREE_DIFF_TONE: { readonly [S in TreeDiffStatus]: {
  readonly row: string;
  readonly text: string;
  readonly mark: string;
}; };
/** "+3 −1 ~2 ↕1" change counts. */
export declare function TreeDiffCountBadges({ counts, className }: {
  /** The change counts to show. */
  readonly counts: TreeDiffCounts;
  /** Classes for the badge group. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The toolbar of the preset, also usable inside your own `TreeDiffView.Root`. */
export declare function TreeDiffToolbar({ title, actions, className }: {
  /** Title at the start of the toolbar (e.g. the file name). */
  readonly title?: ReactNode;
  /** Extra toolbar content, before the built-in controls. */
  readonly actions?: ReactNode;
  /** Classes for the toolbar. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** One styled row: indent, chevron, key, and the value (old → new for a change). */
export declare function TreeDiffRowView({ row, index, classNames: cls, formatValue, rowHeight }: {
  /** The row to render. */
  readonly row: TreeDiffRow;
  /** The row's position in the list. */
  readonly index: number;
  /**
   * Classes for the row, its key and its value.
   * @default {}
   */
  readonly classNames?: TreeDiffClassNames;
  /** Formats a value preview; defaults to a one-line JSON-ish preview. */
  readonly formatValue?: TreeDiffProps["formatValue"];
  /** Row height in px. */
  readonly rowHeight?: number;
}): import("react/jsx-runtime").JSX.Element;
/** The styled tree diff. Pass `oldText`/`newText` (+ `parser`) or `oldValue`/`newValue`. */
export declare function TreeDiff(props: TreeDiffProps): import("react/jsx-runtime").JSX.Element;
//#endregion