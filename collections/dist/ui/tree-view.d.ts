import { CollectionNode, ItemRow } from "../core/model.js";
import "../core/index.js";
import { TreeDisplayRow, TreeItemState, UseTreeViewOptions } from "../react/tree-view.js";
import "../react/index.js";
import { DisplayItem, Entry, ItemState } from "./parts.js";
import { MenuItem } from "./menu.js";
import { CSSProperties, ReactNode, Ref } from "react";
import { DndProviderProps } from "@kitora/dnd";
//#region src/ui/tree-view.d.ts
/** The tree parts a `classNames` map can style. */
export interface TreeViewClassNames {
  /** Class names for the scrolling `role="tree"` element. */
  readonly root?: string;
  /** Class names for each item row. */
  readonly item?: string;
  /** Class names for each expand chevron. */
  readonly toggle?: string;
  /** Class names for each checkbox. */
  readonly check?: string;
  /** Class names for each loading or error row. */
  readonly status?: string;
  /** Class names for the empty row. */
  readonly empty?: string;
}
/** What the root's render-prop child is handed. */
export interface TreeViewRenderState<T extends DisplayItem<T>> {
  /** The rows to mount now: items, and loading or error rows under branches being fetched. */
  readonly rows: readonly TreeDisplayRow<T>[];
  /** The current filter query, for highlighting matches. */
  readonly filter: string;
}
/** What `apiRef` exposes, for a toolbar button or a menu of the host's own. */
export interface TreeViewHandle {
  /** Opens the inline rename on item `id` (when it is `renamable`). */
  readonly startRename: (id: string) => void;
  /** Moves the focus to item `id` when it is visible. */
  readonly focusItem: (id: string) => void;
}
export interface TreeViewRootProps<T extends DisplayItem<T>> extends Omit<UseTreeViewOptions<T>, "rowHeight" | "dragLabels" | "renameLabels"> {
  /** Accessible name of the tree when there is no visible label. */
  readonly "aria-label"?: string;
  /** Id of the element that names the tree. */
  readonly "aria-labelledby"?: string;
  /** Max height in px before it scrolls (default: none). */
  readonly height?: number;
  /** Row height in px the virtual window counts in (the kit's compact row). @default 28 */
  readonly rowHeight?: number;
  /** Class names for the tree, after `classNames.root`. */
  readonly className?: string;
  /** Class names for the parts, by name. @default {} */
  readonly classNames?: TreeViewClassNames;
  /** Inline style for the tree, merged over its max height. */
  readonly style?: CSSProperties;
  /** More entries for a row's context menu (Rename, Delete, …), after the tree's own; the menu mounts only while dragging (or renaming) is on, or when this is given. */
  readonly menuItems?: (item: T) => readonly CollectionNode<MenuItem>[];
  /** Receives the tree's commands (`startRename`, `focusItem`), for a toolbar button or a menu of the host's own. */
  readonly apiRef?: Ref<TreeViewHandle>;
  /** The escape hatch for a dragging tree: any other dnd `DndProvider` option (sensors, auto-scroll, presentation, more plugins, monitor callbacks); the drop rules, `onMove`, `project` and `selection` stay the tree's. */
  readonly dndProviderProps?: Partial<Omit<DndProviderProps<unknown>, "children" | "onMove" | "project" | "selection">>;
  /** The parts, or a function of the rows to draw (typed with your item type). */
  readonly children: ReactNode | ((state: TreeViewRenderState<T>) => ReactNode);
}
/** The scrolling `role="tree"` element; owns the state and hands it to the parts. */
declare function TreeViewRoot<T extends DisplayItem<T> = Entry>({ height, rowHeight, className, classNames, style, menuItems, dndProviderProps, apiRef, children, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...options }: TreeViewRootProps<T>): import("react/jsx-runtime").JSX.Element;
export interface TreeViewItemProps<T extends DisplayItem<T>> {
  /** The item row this element draws. */
  readonly row: ItemRow<T>;
  /** Class names for the row, after `classNames.item`. */
  readonly className?: string;
  /** The row's content, or a function of its state. */
  readonly children: ReactNode | ((state: TreeItemState) => ReactNode);
}
/** One `treeitem` row, indented by its level, with the roving, selection and `data-*` attributes. */
declare function TreeViewItem<T extends DisplayItem<T>>(props: TreeViewItemProps<T>): import("react/jsx-runtime").JSX.Element;
/** The expand chevron of the enclosing item (an empty spacer on a leaf, so labels line up). */
declare function TreeViewToggle({ className }: {
  /** Class names for the chevron, after `classNames.toggle`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The tri-state checkbox of the enclosing item (renders nothing unless `checkboxes` is on). */
declare function TreeViewCheck({ className }: {
  /** Class names for the checkbox, after `classNames.check`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** What the rename input selects when it opens: the whole name, or a file name's stem (not its extension). */
export type TreeRenameSelection = "all" | "stem";
/** The inline rename input of the enclosing row: renders only while that row is being renamed, in place of its label. */
declare function TreeViewRename({ className, select }: {
  /** Class names for the input. */
  readonly className?: string;
  /**
   * What is selected when it opens: the whole name, or the stem of a file name ("report" of "report.pdf").
   * @default "all"
   */
  readonly select?: TreeRenameSelection;
}): import("react/jsx-runtime").JSX.Element | null;
export interface TreeViewStatusProps<T> {
  /** The loading or error row this element draws. */
  readonly row: Extract<TreeDisplayRow<T>, {
    kind: "status";
  }>;
  /** Class names for the row, after `classNames.status`. */
  readonly className?: string;
}
/** A loading / error row under a branch whose children are being fetched; not a treeitem, so roving skips it. */
declare function TreeViewStatus<T>({ row, className }: TreeViewStatusProps<T>): import("react/jsx-runtime").JSX.Element;
/** Shown only when the tree has no rows (default text: "No matches" while filtering, else "Empty"). */
declare function TreeViewEmpty({ className, children }: {
  /** Class names for the row, after `classNames.empty`. */
  readonly className?: string;
  /** The message; default a localised "No matches" while filtering, else "Empty". */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
export interface TreeViewProps<T extends DisplayItem<T>> extends Omit<TreeViewRootProps<T>, "children"> {
  /** Draws an item's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
}
/** The convenience preset: Root + Empty + Item (Toggle + Check + `ItemContent`) + Status, nothing else. */
declare function TreeViewPreset<T extends DisplayItem<T> = Entry>({ renderItem, ...root }: TreeViewProps<T>): import("react/jsx-runtime").JSX.Element;
/** `<TreeView …/>` is the preset; `TreeView.Root` / `.Item` / `.Toggle` / `.Check` / `.Rename` / `.Status` / `.Empty` are the parts it is built from. */
export declare const TreeView: typeof TreeViewPreset & {
  Root: typeof TreeViewRoot;
  Item: typeof TreeViewItem;
  Toggle: typeof TreeViewToggle;
  Check: typeof TreeViewCheck;
  Rename: typeof TreeViewRename;
  Status: typeof TreeViewStatus;
  Empty: typeof TreeViewEmpty;
};
//#endregion
export { TreeViewCheck, TreeViewEmpty, TreeViewItem, TreeViewRename, TreeViewRoot, TreeViewStatus, TreeViewToggle };