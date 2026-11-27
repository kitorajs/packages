import { ApplyMoveOptions, MoveOp } from "../core/moves.js";
import { TreeNode } from "./model.js";
//#region src/tree/apply.d.ts
/** True when `op` would put a moved node inside its own subtree (a refused drop). A self-drop is not one: it changes nothing. */
export declare function isDropIntoDescendant<T>(nodes: readonly TreeNode<T>[], op: MoveOp): boolean;
/** Options for `applyTreeMove`; `duplicate` makes the new subtree of a `copy` / `link` drop. */
export type ApplyTreeMoveOptions<T> = ApplyMoveOptions<TreeNode<T>>;
/**
 * The tree after `op`; pure, the branches the op does not touch keep their
 * identity (a memoised row does not re-render), and a move that changes
 * nothing returns `nodes` itself. Selected children of a
 * selected folder move with it, once (`topmostIds`). A self-drop, or an op
 * naming no node of the tree, returns `nodes` unchanged. A target that no
 * longer exists means the end of the root list (D49). Throws `MoveOpError`
 * for a move into a moved node's own subtree, and for `copy` / `link` without
 * `options.duplicate`.
 */
export declare function applyTreeMove<T>(nodes: readonly TreeNode<T>[], op: MoveOp, options?: ApplyTreeMoveOptions<T>): readonly TreeNode<T>[];
//#endregion