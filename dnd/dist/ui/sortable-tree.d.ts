import { Direction } from "../core/vocabulary.js";
import { MoveOp } from "../core/moves.js";
import { TreeNode } from "../tree/model.js";
import { DndProviderProps } from "../react/kit.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/sortable-tree.d.ts
/** What `renderItem` gets besides the node. */
export interface TreeItemState {
  /** The node's level: 0 for a root. */
  readonly depth: number;
  /** True when it has children and they are shown. */
  readonly expanded: boolean;
  /** Number of direct children. */
  readonly childCount: number;
  /** Part of the drag (the pressed row or another selected one). */
  readonly isDragging: boolean;
  /** Whether the node is selected (`selectable`). */
  readonly selected: boolean;
  /** Whether the node cannot be dragged (`isDisabled`). */
  readonly disabled: boolean;
}
/** `SortableTree` props. */
export interface SortableTreeProps<T> {
  /** Container id (the MoveOp's `container`); default a generated one. Unique per page. */
  readonly id?: string;
  /** Controlled: the app owns the tree and applies `onItemsChange`. */
  readonly items?: readonly TreeNode<T>[];
  /** Uncontrolled: the starting tree. */
  readonly defaultItems?: readonly TreeNode<T>[];
  /** Every drop's new tree and the MoveOp that made it (one op per drag, a whole selection included). */
  readonly onItemsChange?: (items: readonly TreeNode<T>[], op: MoveOp) => void;
  /** Renders one row, with its depth, expansion, selection and drag state. */
  readonly renderItem: (node: TreeNode<T>, state: TreeItemState) => ReactNode;
  /** Accessible name of the tree. */
  readonly label: string;
  /** Nodes open at mount; default every node. */
  readonly defaultExpanded?: readonly string[];
  /** Every open / close, with the open ids. */
  readonly onExpandedChange?: (expanded: readonly string[]) => void;
  /** Px per level, for the rows and for the drag offset that changes depth; default {@link DEFAULT_TREE_INDENT}. */
  readonly indent?: number;
  /** Deepest level a drop may create (0 = roots only); default unlimited. */
  readonly maxDepth?: number;
  /** Dwell before a hovered collapsed node opens, ms, or false to turn spring-loading off; default {@link SPRING_DWELL_MS}. */
  readonly springLoad?: number | false;
  /** Click / Ctrl-click / Shift-click selection and multi-row drags (D96); default false. */
  readonly selectable?: boolean;
  /** Every selection change, in visible order. */
  readonly onSelectionChange?: (ids: readonly string[]) => void;
  /** Rows that cannot be dragged (D29); drops can still land around them. */
  readonly isDisabled?: (node: TreeNode<T>) => boolean;
  /** Writing direction (`rtl` mirrors the indent and the offset); default `ltr`. */
  readonly dir?: Direction;
  /** Extra classes for the tree. */
  readonly className?: string;
  /** The escape hatch: any `DndProvider` option the props above do not name. `onMove`, `project` and `selection` belong to the preset. */
  readonly providerProps?: Partial<Omit<DndProviderProps<unknown>, "children" | "onMove" | "project" | "selection">>;
}
/** The styled sortable tree; see the file header. */
export declare function SortableTree<T>(props: SortableTreeProps<T>): ReactNode;
//#endregion