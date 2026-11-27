import { MoveOp } from "../core/moves.js";
import { KeyModifiers } from "../core/types.js";
import { TreeNode } from "../tree/model.js";
import { ApplyTreeMoveOptions } from "../tree/apply.js";
//#region src/react/multi.d.ts
/** `useSelection` options. */
export interface SelectionOptions {
  /** Ids selected at mount. */
  readonly defaultSelected?: readonly string[];
  /** Every change, in list order. */
  readonly onSelectionChange?: (ids: readonly string[]) => void;
}
/** What `useSelection` returns. */
export interface Selection {
  /** The selected ids, in the order of the list they were picked in. */
  readonly ids: readonly string[];
  readonly isSelected: (id: string) => boolean;
  /**
   * A click on `id` in the list `order` (its visible ids): plain replaces,
   * Ctrl / Cmd toggles, Shift extends from the last clicked item.
   */
  readonly select: (id: string, keys: Pick<KeyModifiers, "ctrl" | "meta" | "shift">, order: readonly string[]) => void;
  readonly clear: () => void;
  /** The batch a press on `id` drags: the selection if `id` is in it, else `[id]`. Pass it as the provider's `selection`. */
  readonly batchFor: (id: string) => readonly string[];
}
/** Multi-select state (D96); see the file header. */
export declare function useSelection(options?: SelectionOptions): Selection;
/** `useTreeState` options: `items` controlled, or `defaultItems` owned by the hook. */
export interface TreeStateOptions<T> {
  /** Controlled: the app owns the tree and must apply `onItemsChange`. */
  readonly items?: readonly TreeNode<T>[];
  /** Uncontrolled: the starting tree. */
  readonly defaultItems?: readonly TreeNode<T>[];
  /** Every drop's new tree and the MoveOp that made it (one op for a whole multi-select batch: one undo step). */
  readonly onItemsChange?: (items: readonly TreeNode<T>[], op: MoveOp) => void;
  /** Required for `copy` / `link` drops (see `applyTreeMove`). */
  readonly duplicate?: ApplyTreeMoveOptions<T>["duplicate"];
}
/** `useTreeState`'s result: the tree to render and the `onMove` to hand the provider. */
export interface TreeState<T> {
  /** The tree to render, in its current shape. */
  readonly items: readonly TreeNode<T>[];
  /** Applies a drop; hand it to the provider's `onMove`. */
  readonly onMove: (op: MoveOp) => void;
}
/** A tree's nodes, controlled or uncontrolled (D92), drops applied with `applyTreeMove` (D41). */
export declare function useTreeState<T>(options: TreeStateOptions<T>): TreeState<T>;
//#endregion