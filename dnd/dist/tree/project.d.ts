import { Direction, DropPosition } from "../core/vocabulary.js";
import { MoveOp } from "../core/moves.js";
import { FlatTreeNode } from "./model.js";
//#region src/tree/project.d.ts
/** Default indent per level, px: the preset's row padding step and the offset that changes depth by one. */
export declare const DEFAULT_TREE_INDENT = 16;
/** What `projectTreeDrop` reads. */
export interface TreeProjectionInput<T> {
  /** The visible rows, as `flattenTree` returns them. */
  readonly rows: readonly FlatTreeNode<T>[];
  /** The dragged ids, the pressed one first (`DragSource.ids`). */
  readonly ids: readonly string[];
  /** The hit row and the half of it the pointer is in. */
  readonly over: {
    readonly id: string;
    readonly position: DropPosition;
  };
  /** Horizontal drag offset in px (`pointer.x - origin.x`). */
  readonly offsetX: number;
  /** Px per depth level; default {@link DEFAULT_TREE_INDENT}. */
  readonly indent?: number;
  /** Deepest level a drop may create (0 = roots only); default unlimited. */
  readonly maxDepth?: number;
  /** `rtl` mirrors the offset: dragging left nests. */
  readonly direction?: Direction;
}
/** A projected tree drop. */
export interface TreeProjection {
  /** The depth the dragged node will have. */
  readonly depth: number;
  /** Its new parent; null = a root. */
  readonly parentId: string | null;
  /** The MoveOp destination that puts it there. */
  readonly target: string | null;
  readonly position: DropPosition;
  /** Index in `rows` of the staying row the drop line sits under; -1 = above the first row. */
  readonly after: number;
}
/**
 * The tree drop for a hit row and a horizontal offset; null when the hit row
 * is inside a dragged subtree (a node cannot move into itself, D41) or unknown.
 * See the file header for the depth rule.
 */
export declare function projectTreeDrop<T>(input: TreeProjectionInput<T>): TreeProjection | null;
/** `op` with its destination replaced by the projection's; the engine's `project` hook returns this. */
export declare function withTreeDestination(op: MoveOp, projection: TreeProjection): MoveOp;
//#endregion