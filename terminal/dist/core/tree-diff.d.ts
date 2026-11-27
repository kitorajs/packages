//#region src/core/tree-diff.d.ts
/** A parsed document value: what JSON can express. */
export type TreeDiffValue = null | boolean | number | string | readonly TreeDiffValue[] | {
  readonly [key: string]: TreeDiffValue;
};
/** Parses source text into a value; throw an Error with a readable message on bad input. */
export interface TreeDiffParser {
  readonly name: string;
  parse(text: string): TreeDiffValue;
}
/** Narrows an `unknown` (e.g. `JSON.parse` output) to a {@link TreeDiffValue}; functions/undefined become null. */
export declare function toTreeDiffValue(value: unknown): TreeDiffValue;
/** Default parser: `JSON.parse`. */
export declare const jsonTreeParser: TreeDiffParser;
/** Parses the YAML subset described above. Throws `Error("YAML line N: …")` on what it cannot read. */
export declare function parseYamlSubset(text: string): TreeDiffValue;
/** The built-in YAML-subset parser (see the limits in this file's comment). */
export declare const yamlTreeParser: TreeDiffParser;
/** A node's status. `moved` = same id-keyed array item, same content, new relative position. */
export type TreeDiffStatus = "added" | "removed" | "changed" | "unchanged" | "moved";
/** Container shape of a node (a changed node whose type changed takes the new side's kind). */
export type TreeDiffKind = "object" | "array" | "value";
/** Changes in a diff subtree, by kind. */
export interface TreeDiffCounts {
  readonly added: number;
  readonly removed: number;
  readonly changed: number;
  readonly moved: number;
}
/** One node of a tree diff: its key and path, status, old and new values, and its children. */
export interface TreeDiffNode {
  /** Stable id: the JSON-pointer-like path (`/spec/containers/0/image`). */
  readonly id: string;
  /** Key in the parent object, or array index (new index; old index for removed items). */
  readonly key: string | number;
  readonly path: readonly (string | number)[];
  readonly status: TreeDiffStatus;
  readonly kind: TreeDiffKind;
  /** Present unless the node was added. */
  readonly oldValue?: TreeDiffValue;
  /** Present unless the node was removed. */
  readonly newValue?: TreeDiffValue;
  /** For id-matched array items: the item's position in the old array. */
  readonly oldIndex?: number;
  /** For a changed id-matched item that also moved. */
  readonly moved?: boolean;
  readonly children: readonly TreeDiffNode[];
  /** Changes in this subtree, counted at the leaves (an added object counts once). */
  readonly counts: TreeDiffCounts;
}
/** Options for {@link treeDiff}: how array items are matched and whether moves are reported. */
export interface TreeDiffOptions {
  /**
   * How array items are matched: by index (default), or by an id property (`"name"`, `"id"`), or by a
   * function returning an item's id (undefined = no id, falls back to index for that item).
   */
  readonly arrayKey?: string | ((item: TreeDiffValue, path: readonly (string | number)[]) => string | undefined);
  /** Report `moved` for id-matched items whose relative order changed (default true). */
  readonly detectMoves?: boolean;
}
/** Structural diff of two values. The root node has an empty path and key `""`. */
export declare function treeDiff(oldValue: TreeDiffValue, newValue: TreeDiffValue, options?: TreeDiffOptions): TreeDiffNode;
/** Total changes of a tree (added + removed + changed + moved). */
export declare function treeDiffChangeCount(counts: TreeDiffCounts): number;
/** One visible row of a flattened tree diff: the node, its depth and its expand state. */
export interface TreeDiffRow {
  readonly node: TreeDiffNode;
  /** Nesting level, 0 for the root's children. */
  readonly depth: number;
  readonly expandable: boolean;
  readonly expanded: boolean;
}
/** Options for {@link flattenTreeDiff}: which nodes are open and whether unchanged nodes are hidden. */
export interface TreeDiffFlattenOptions {
  /** Node ids that are open. */
  readonly expanded: ReadonlySet<string>;
  /** Hide unchanged nodes (and containers with no change inside). */
  readonly onlyChanges?: boolean;
}
/** The visible rows of a diff tree, depth first, honouring expand state and the only-changes filter. */
export declare function flattenTreeDiff(root: TreeDiffNode, options: TreeDiffFlattenOptions): TreeDiffRow[];
/** Every container id in the tree (for "expand all"), optionally only those with changes inside. */
export declare function treeDiffContainerIds(root: TreeDiffNode, onlyDirty?: boolean): string[];
/** The changes a reader steps through with next/prev: the outermost changed node of each change, depth first. */
export declare function treeDiffChangeTargets(root: TreeDiffNode): TreeDiffNode[];
/** Ids of every ancestor of `id` in the tree (to expand before revealing it). */
export declare function treeDiffAncestorIds(root: TreeDiffNode, id: string): string[];
/** A short one-line preview of a value (`{3 keys}`, `[5 items]`, `"text"`, `42`). */
export declare function formatTreeDiffValue(value: TreeDiffValue | undefined, maxLength?: number): string;
//#endregion