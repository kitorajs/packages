import { CollectionItem } from "./model.js";
//#region src/core/tree-nodes.d.ts
/** A node in the dnd kit's tree shape: the item as `data`, its children as nodes. */
export interface ItemTreeNode<T> {
  readonly id: string;
  readonly data: T;
  readonly children: readonly ItemTreeNode<T>[];
}
/** The items as dnd tree nodes: each item becomes `data`, its `children` (none = []) become nodes. */
export declare function toTreeNodes<T extends CollectionItem<T>>(items: readonly T[]): ItemTreeNode<T>[];
/**
 * The dnd tree nodes back as items: each node's `data` with `children` set to its nodes (an item
 * that had no `children` and still has none keeps it undefined, so a leaf stays a leaf). An item
 * whose children did not change is the same object.
 */
export declare function fromTreeNodes<T extends CollectionItem<T>>(nodes: readonly ItemTreeNode<T>[]): T[];
//#endregion