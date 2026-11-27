import { JsonLine, JsonPathFormat } from "../core/json.js";
import { JsonTreeState, UseJsonTreeOptions } from "../react/json-tree.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/json-viewer.d.ts
/** A class per part of the `JsonViewer` preset, merged after the part's own classes. */
export interface JsonViewerClassNames {
  /** Class for the frame. */
  readonly root?: string;
  /** Class for the toolbar. */
  readonly toolbar?: string;
  /** Class for the search box. */
  readonly search?: string;
  /** Class for the tree. */
  readonly tree?: string;
  /** Class for each node row. */
  readonly row?: string;
}
interface JsonViewerContextValue extends JsonTreeState {
  readonly rootName: string | undefined;
  readonly pathFormat: JsonPathFormat;
  readonly maxStringLength: number;
}
/** The tree state of the nearest `JsonViewer.Root`; throws outside one. */
export declare function useJsonViewerContext(): JsonViewerContextValue;
export interface JsonViewerRootProps extends UseJsonTreeOptions {
  /** The viewer parts: `JsonViewer.Toolbar`, `JsonViewer.Tree` and the rest. */
  readonly children: ReactNode;
  /** The name drawn for the root (`response`, `$`); default none. */
  readonly rootName?: string;
  /**
   * Path style for "Copy path": `js` (`$.a[0]`), `pointer` or `jq`.
   * @default "js"
   */
  readonly pathFormat?: JsonPathFormat;
  /**
   * Collapse strings longer than this behind "…".
   * @default 120
   */
  readonly maxStringLength?: number;
  /** Class for the frame. */
  readonly className?: string;
}
declare function JsonViewerRoot({ children, rootName, pathFormat, maxStringLength, className, ...options }: JsonViewerRootProps): import("react/jsx-runtime").JSX.Element;
declare function JsonViewerToolbar({ children, className }: {
  readonly children: ReactNode;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
declare function JsonViewerSearch({ placeholder, className }: {
  readonly placeholder?: string;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** "2 of 5" / "No matches" while a query is set; nothing otherwise. */
declare function JsonViewerMatchCount({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
declare function JsonViewerExpandAll({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
declare function JsonViewerCollapseAll({ className }: {
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
declare function JsonViewerCopyAll({ label, className }: {
  readonly label?: string;
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface JsonViewerTreeProps {
  /** Max height in px before the tree scrolls. */
  readonly maxHeight?: number;
  /** Class for the tree. */
  readonly className?: string;
  /** Class for each node row. */
  readonly rowClassName?: string;
  /** Draw each node row yourself (default `JsonViewer.Row`); closing brackets stay the kit's. */
  readonly renderRow?: (line: JsonLine, state: JsonViewerContextValue) => ReactNode;
  /** Trailing actions on each row (default Copy path and Copy value); `null` hides them. */
  readonly renderActions?: ((line: JsonLine) => ReactNode) | null;
}
declare function JsonViewerTree({ maxHeight, className, rowClassName, renderRow, renderActions }: JsonViewerTreeProps): import("react/jsx-runtime").JSX.Element;
export interface JsonViewerRowProps {
  /** The node line the row draws. */
  readonly line: JsonLine;
  /** Class for the row. */
  readonly className?: string | undefined;
  /** Trailing actions on the row (default Copy path and Copy value); `null` hides them. */
  readonly renderActions?: ((line: JsonLine) => ReactNode) | null | undefined;
}
declare function JsonViewerRow({ line, className, renderActions }: JsonViewerRowProps): import("react/jsx-runtime").JSX.Element;
export interface JsonViewerProps extends UseJsonTreeOptions {
  /**
   * Show the search box and expand/collapse-all toolbar.
   * @default true
   */
  readonly toolbar?: boolean;
  /** The name drawn for the root (`response`, `$`); none when omitted. */
  readonly rootName?: string;
  /**
   * Path style for "Copy path": `js` (`$.a[0]`), `pointer` or `jq`.
   * @default "js"
   */
  readonly pathFormat?: JsonPathFormat;
  /** Max height in px before the tree scrolls. */
  readonly maxHeight?: number;
  /**
   * Collapse strings longer than this behind "…".
   * @default 120
   */
  readonly maxStringLength?: number;
  /** Class for the frame. */
  readonly className?: string;
  /** A class per part: root, toolbar, search, tree, row. */
  readonly classNames?: JsonViewerClassNames;
}
/** The preset: Root › Toolbar (Search, MatchCount, ExpandAll, CollapseAll, CopyAll) › Tree. Built only from the public parts. */
declare function JsonViewerPreset({ toolbar, maxHeight, className, classNames, ...rootProps }: JsonViewerProps): import("react/jsx-runtime").JSX.Element;
/** A collapsible, searchable JSON tree with copy path and copy value on each row and the WAI-ARIA tree keys. Compose your own from `JsonViewer.Root`, `Toolbar`, `Search`, `MatchCount`, `ExpandAll`, `CollapseAll`, `CopyAll`, `Tree` and `Row`. */
export declare const JsonViewer: typeof JsonViewerPreset & {
  Root: typeof JsonViewerRoot;
  Toolbar: typeof JsonViewerToolbar;
  Search: typeof JsonViewerSearch;
  MatchCount: typeof JsonViewerMatchCount;
  ExpandAll: typeof JsonViewerExpandAll;
  CollapseAll: typeof JsonViewerCollapseAll;
  CopyAll: typeof JsonViewerCopyAll;
  Tree: typeof JsonViewerTree;
  Row: typeof JsonViewerRow;
};
//#endregion
export {};