//#region src/tree/model.d.ts
/** One node: an id unique across the whole tree, the app's payload, and its children in order. */
export interface TreeNode<T> {
  readonly id: string;
  readonly data: T;
  readonly children: readonly TreeNode<T>[];
}
/** One visible row of a flattened tree. */
export interface FlatTreeNode<T> {
  readonly id: string;
  readonly data: T;
  /** null for a root node. */
  readonly parentId: string | null;
  /** 0 for a root node, +1 per level. */
  readonly depth: number;
  /** Its index among its siblings. */
  readonly index: number;
  /** How many children it has, visible or not: what an expand toggle and spring-loading read. */
  readonly childCount: number;
  /** False when it has children that are hidden (collapsed); true for an open node or a leaf. */
  readonly expanded: boolean;
  /** The node itself, so a row can render its payload and its subtree without a lookup. */
  readonly node: TreeNode<T>;
}
/**
 * The rows of `nodes` in display order (pre-order). With `isExpanded`, a node
 * it answers false for hides its descendants; without it every node is shown.
 */
export declare function flattenTree<T>(nodes: readonly TreeNode<T>[], isExpanded?: (id: string) => boolean): FlatTreeNode<T>[];
/** A row of a flat tree as `buildTree` reads it: id, payload and parent, in display order. */
export interface TreeRow<T> {
  readonly id: string;
  readonly data: T;
  readonly parentId: string | null;
}
/**
 * The nested tree of `rows` (the inverse of `flattenTree` with every node
 * expanded; also what a server's `parent_id` rows build into). Children keep
 * their order in `rows`; a row whose parent is missing becomes a root, so a
 * partial page of rows never loses a node.
 */
export declare function buildTree<T>(rows: readonly TreeRow<T>[]): TreeNode<T>[];
/** The node `id`, or undefined. */
export declare function findNode<T>(nodes: readonly TreeNode<T>[], id: string): TreeNode<T> | undefined;
/** Every id below `node` (not `node` itself), in pre-order. */
export declare function descendantIds<T>(node: TreeNode<T>): string[];
/** True when `id` sits strictly below `ancestor` in `nodes`. */
export declare function isDescendant<T>(nodes: readonly TreeNode<T>[], ancestor: string, id: string): boolean;
/**
 * `ids` without the ones whose ancestor is also in `ids`, in pre-order: moving
 * a folder moves its contents, so a selected child of a selected folder is not
 * moved a second time (D96 on a tree).
 */
export declare function topmostIds<T>(nodes: readonly TreeNode<T>[], ids: readonly string[]): string[];
//#endregion