//#region src/dom/reorder.d.ts
/** How a node was moved: the closed set `moveNode` reports, so a demo or test can show which path ran. */
export declare const MOVE_METHODS: readonly ["moveBefore", "insertBefore"];
/** How `moveNode` moved a node: one of `MOVE_METHODS`. */
export type MoveMethod = (typeof MOVE_METHODS)[number];
/** Whether this browser keeps node state across a reorder. */
export declare function hasMoveBefore(): boolean;
/** `moveNode` options. */
export interface MoveNodeOptions {
  /** Force a path, for demos and tests that compare both; default: moveBefore when it exists. */
  readonly method?: MoveMethod;
}
/**
 * Moves `node` before `before` (null = append) inside `parent` and returns the
 * method used. Focus inside `node` is kept: free with moveBefore, restored
 * (without scrolling) after an insertBefore (D112).
 */
export declare function moveNode(parent: Node, node: Element, before: Node | null, options?: MoveNodeOptions): MoveMethod;
/**
 * Reorders `parent`'s element children to match `order` (each element must be
 * a child of `parent`), moving only the nodes that are out of place; returns
 * the method of the last move, or null when nothing moved.
 */
export declare function reorderChildren(parent: Element, order: readonly Element[], options?: MoveNodeOptions): MoveMethod | null;
//#endregion