import { TextMeasurer } from "./text.js";
import { TreeAccess } from "./tree.js";
//#region src/core/mindmap.d.ts
/** One topic of a mind map, with its child topics; the root node is the whole map. */
export interface MindNode {
  /** Unique id within the map. */
  readonly id: string;
  /** The topic's label. */
  readonly text: string;
  /** Child topics, in order. */
  readonly children: readonly MindNode[];
  /** Whether the branch is folded, hiding its children. */
  readonly collapsed?: boolean;
  /** Branch colour; children inherit it unless they set their own. */
  readonly color?: string;
}
/** The node with this id, or null when the map has none. */
export declare function findMindNode(root: MindNode, id: string): MindNode | null;
/** The chain of ids from the root to `id` (inclusive), or [] when absent. */
export declare function mindPath(root: MindNode, id: string): string[];
/** The id of the parent of `id`, or null for the root or an absent id. */
export declare const mindParentId: (root: MindNode, id: string) => string | null;
/** Apply `fn` to the node `id`; untouched branches keep their identity. */
export declare function updateMindNode(root: MindNode, id: string, fn: (n: MindNode) => MindNode): MindNode;
/** Add `child` as the last child of `parentId` and expand the parent. */
export declare const addMindChild: (root: MindNode, parentId: string, child: MindNode) => MindNode;
/** Add `sibling` right after `id`. Adding a sibling to the root adds a child instead. */
export declare function addMindSibling(root: MindNode, id: string, sibling: MindNode): MindNode;
/** Remove `id` and its subtree. The root cannot be removed. */
export declare function removeMindNode(root: MindNode, id: string): MindNode;
/** Fold or unfold the branch `id`; a leaf is left as it is. */
export declare const toggleMindNode: (root: MindNode, id: string) => MindNode;
/** Set the text of node `id`. */
export declare const renameMindNode: (root: MindNode, id: string, text: string) => MindNode;
/** The node to focus after `id` is removed: next sibling, else previous, else the parent. */
export declare function focusAfterRemove(root: MindNode, id: string): string | null;
/** Count of every node under `n` (collapsed or not), for the "+3" badge on a folded branch. */
export declare const descendantCount: (n: MindNode) => number;
/** Topic box sizes: the root is larger; widths follow the text. */
export interface MindSizing {
  readonly fontSize: number;
  readonly rootFontSize: number;
  readonly padX: number;
  readonly height: number;
  readonly rootHeight: number;
  readonly maxWidth: number;
}
/** Topic sizes used when none are given. */
export declare const DEFAULT_MIND_SIZING: MindSizing;
/** The tree accessor the layout needs, sizing topics by their text. */
export declare function mindAccess(root: MindNode, sizing?: MindSizing, measurer?: TextMeasurer): TreeAccess<MindNode>;
/** Branch colours the mind map cycles through for the root's children. */
export declare const MIND_PALETTE: readonly ["#6366f1", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444", "#ec4899", "#8b5cf6", "#14b8a6"];
/**
 * The colour each node draws with: the root's children take the palette in turn unless they set
 * their own, and every descendant inherits its branch colour unless it sets one.
 */
export declare function branchColors(root: MindNode, palette?: readonly string[], rootColor?: string): Map<string, string>;
//#endregion