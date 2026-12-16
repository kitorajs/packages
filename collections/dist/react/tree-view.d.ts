import { CollectionItem, ItemRow } from "../core/model.js";
import { ItemMatcher } from "../core/filter.js";
import { SelectionMode } from "../core/selection.js";
import { CheckState, LoadedChildren } from "../core/tree.js";
import { VirtualRange } from "../core/virtual.js";
import "../core/index.js";
import { TreeDragApi, TreeDragLabels, TreeDragOptions } from "./tree-drag.js";
import { TreeRenameInputProps, TreeRenameLabels, TreeRenameOptions, TreeRenameState } from "./tree-rename.js";
import { ChildPressEvent } from "@kitora/primitives/dom";
import { KeyboardEvent } from "react";
//#region src/react/tree-view.d.ts
/** Where a branch's lazy load is. */
export declare const TREE_LOAD_STATES: readonly ["loading", "error"];
/** Where a branch's lazy load is: `loading` or `error`. */
export type TreeLoadState = (typeof TREE_LOAD_STATES)[number];
/** One display row: an item, or a loading / error row under a branch whose children are being fetched. */
export type TreeDisplayRow<T> = {
  readonly kind: "item";
  readonly key: string;
  readonly row: ItemRow<T>;
} | {
  readonly kind: "status";
  readonly key: string;
  readonly level: number;
  readonly status: TreeLoadState;
  readonly item: T;
};
/** Options for `useTreeView`: the tree, selection, expansion, checks, lazy loading, filter, virtual rows and the drag options. */
export interface UseTreeViewOptions<T extends CollectionItem<T>> extends TreeDragOptions<T>, TreeRenameOptions<T> {
  /** The root items; each may hold `children`. */
  readonly items: readonly NoInfer<T>[];
  /** How items select; ignored when `checkboxes` is on. @default "single" */
  readonly selectionMode?: SelectionMode;
  /** Controlled selection (ids); leave undefined to let the hook keep its own, seeded by `defaultValue`. */
  readonly value?: readonly string[];
  /** Starting selection (ids) when uncontrolled. */
  readonly defaultValue?: readonly string[];
  /** Called when the selection changes, with the selected ids. */
  readonly onChange?: (ids: string[]) => void;
  /** Controlled open branches (ids); leave undefined to let the hook keep its own, seeded by `defaultExpanded`. */
  readonly expanded?: readonly string[];
  /** Branches open at the start when uncontrolled. */
  readonly defaultExpanded?: readonly string[];
  /** Called when a branch opens or closes, with the open branch ids. */
  readonly onExpandedChange?: (ids: string[]) => void;
  /** Whether to draw tri-state checkboxes; the checked value lists leaf ids only. */
  readonly checkboxes?: boolean;
  /** Controlled checked leaves (ids); leave undefined to let the hook keep its own, seeded by `defaultChecked`. */
  readonly checked?: readonly string[];
  /** Leaves checked at the start when uncontrolled. */
  readonly defaultChecked?: readonly string[];
  /** Called when a check changes, with the checked leaf ids. */
  readonly onCheckedChange?: (leafIds: string[]) => void;
  /** Children of a branch marked `hasChildren`, fetched when it first opens. */
  readonly loadChildren?: (item: T) => Promise<readonly T[]>;
  /**
   * The children `loadChildren` has fetched, by branch id. Leave it out and the
   * tree keeps them itself (lost when it unmounts); pass it with
   * `onLoadedChange` when a host must keep them across remounts or read the
   * loaded nodes too (TreeSelect does both: its popup tree remounts on every
   * open, and its chips label loaded children).
   */
  readonly loaded?: LoadedChildren<T>;
  /** Called when `loadChildren` has fetched a branch, with every loaded branch so far. */
  readonly onLoadedChange?: (loaded: LoadedChildren<T>) => void;
  /** Enter or double-click on a leaf. */
  readonly onAction?: (item: T) => void;
  /** Show only items matching this query (and their ancestors). */
  readonly filter?: string;
  /** How an item matches `filter`; default the label and keywords. */
  readonly match?: ItemMatcher<T>;
  /** Whether to mount only the visible rows. */
  readonly virtual?: boolean;
  /** Fixed row height in px the virtual window counts in. */
  readonly rowHeight: number;
  /** Escape on a row (a tree in a popup closes it). */
  readonly onEscape?: () => void;
  /** The drag's menu labels and announcements; default English (the styled TreeView passes the `collections` catalog's). */
  readonly dragLabels?: TreeDragLabels;
  /** The rename input's name and messages; default English (the styled TreeView passes the `collections` catalog's). */
  readonly renameLabels?: TreeRenameLabels;
}
/** What a tree item is, for a renderer. */
export interface TreeItemState {
  /** Whether the item is selected. */
  readonly selected: boolean;
  /** Whether the branch is open. */
  readonly expanded: boolean;
  /** Whether the item has children (loaded or still to load). */
  readonly branch: boolean;
  /** Whether the item is disabled. */
  readonly disabled: boolean;
  /** Whether the branch's children are being fetched. */
  readonly loading: boolean;
  /** Tri-state check (meaningful when `checkboxes` is on). */
  readonly check: CheckState;
  /** Whether the tree draws tri-state checkboxes. */
  readonly checkboxes: boolean;
  /** Depth of the item, 1 for a root item. */
  readonly level: number;
  /** Whether the item's label is being edited (an inline rename is open on it). */
  readonly renaming: boolean;
}
/** Props for the scrolling `role="tree"` element. */
export interface TreeRootAttributes {
  readonly ref: (element: HTMLDivElement | null) => void;
  readonly role: "tree";
  readonly "aria-multiselectable": true | undefined;
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
/** Props for one `treeitem` element. */
export interface TreeItemAttributes {
  readonly role: "treeitem";
  readonly "data-roving-item": "";
  readonly "data-index": number;
  readonly "data-roving-label": string;
  readonly "data-selected": "" | undefined;
  readonly "data-expanded": "" | undefined;
  readonly "data-disabled": "" | undefined;
  readonly "aria-level": number;
  readonly "aria-setsize": number;
  readonly "aria-posinset": number;
  readonly "aria-expanded": boolean | undefined;
  readonly "aria-selected": boolean | undefined;
  readonly "aria-checked": boolean | "mixed" | undefined;
  readonly "aria-disabled": true | undefined;
  readonly "aria-busy": true | undefined;
  /** Selects the row, unless the press is a child's (`isChildPress`: a control in the row, a popover opened from it, a text selection). */
  readonly onClick: (event: {
    readonly shiftKey: boolean;
  } & ChildPressEvent) => void;
  /** Opens a branch or runs `onAction`, unless the press is a child's. */
  readonly onDoubleClick: (event: ChildPressEvent) => void;
}
/** What `useTreeView` returns: the display rows, prop getters and the branch actions. */
export interface TreeViewApi<T extends CollectionItem<T>> {
  /** Item and status rows to mount now (all, or the virtual window's slice). */
  readonly visibleRows: readonly TreeDisplayRow<T>[];
  /** Every item and status row, mounted or not (the virtual window counts in them). */
  readonly allRows: readonly TreeDisplayRow<T>[];
  /** The item rows only (the roving order). */
  readonly rows: readonly ItemRow<T>[];
  readonly empty: boolean;
  readonly filter: string;
  readonly virtual: boolean;
  readonly range: VirtualRange;
  readonly rootProps: TreeRootAttributes;
  readonly itemProps: (row: ItemRow<T>) => TreeItemAttributes;
  readonly itemState: (row: ItemRow<T>) => TreeItemState;
  /** Opens or closes a branch (loads its children the first time when needed). */
  readonly toggle: (row: ItemRow<T>) => void;
  /** Fetches a branch's children again after a failure. */
  readonly retry: (item: T) => void;
  /** Moves the roving focus to item `id` when it is visible (by id, so it survives a re-sort or a move). */
  readonly focusItem: (id: string) => void;
  /** The drag to reorder and reparent; null while it is off (`draggable` unset, or a `filter` is active). */
  readonly drag: TreeDragApi | null;
  /** Opens the inline rename on item `id` (a "Rename" menu command, a toolbar button); does nothing unless it is `renamable`. F2 on the focused row does the same. */
  readonly startRename: (id: string) => void;
  /** Whether item `id` can be renamed. */
  readonly canRename: (id: string) => boolean;
  /** The open rename (row id, draft, message, pending), or null. */
  readonly rename: TreeRenameState | null;
  /** Props for the input that replaces row `id`'s label while it is renamed; undefined for any other row. */
  readonly renameInputProps: (id: string) => TreeRenameInputProps | undefined;
  /** Id of the element showing the rename message (the input's `aria-describedby`). */
  readonly renameErrorId: string;
}
/** See the file header. */
export declare function useTreeView<T extends CollectionItem<T>>({ items, selectionMode, value, defaultValue, onChange, expanded: expandedProp, defaultExpanded, onExpandedChange, checkboxes, checked: checkedProp, defaultChecked, onCheckedChange, loadChildren, loaded: loadedProp, onLoadedChange, onAction, filter, match, virtual, rowHeight, onEscape, draggable, canDrop, onMove, canHaveChildren, maxDepth, springLoad, activation, dragLabels, renamable, onRename, validateName, renameLabels }: UseTreeViewOptions<T>): TreeViewApi<T>;
//#endregion