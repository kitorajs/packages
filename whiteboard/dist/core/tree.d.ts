import { Box, Point } from "./geometry.js";
//#region src/core/tree.d.ts
/** Every direction a tree can grow. */
export declare const TREE_DIRECTIONS: readonly ["down", "right", "left"];
/** Which way a tree grows from its root: `down` for org charts, `right` or `left` for mind maps. */
export type TreeDirection = (typeof TREE_DIRECTIONS)[number];
/** How the layout reads a tree; any node shape fits. */
export interface TreeAccess<N> {
  id(node: N): string;
  /** Visible children (return [] for a collapsed node). */
  children(node: N): readonly N[];
  size(node: N): {
    readonly w: number;
    readonly h: number;
  };
}
/** How a tree is laid out: its direction and the gaps between nodes. */
export interface TreeLayoutOptions {
  /** Which way the tree grows. */
  readonly direction: TreeDirection;
  /** Gap between siblings. */
  readonly siblingGap: number;
  /** Gap between a parent and its children's level. */
  readonly levelGap: number;
}
/** The layout used when none is given: growing down, 16 between siblings, 48 between levels. */
export declare const DEFAULT_TREE_LAYOUT: TreeLayoutOptions;
/** One node's placed box in a tree layout. */
export interface LaidNode extends Box {
  /** The node's id. */
  readonly id: string;
  /** Levels below the root; the root is 0. */
  readonly depth: number;
  /** The parent's id, or null for the root. */
  readonly parentId: string | null;
}
/** A parent-to-child connector in a tree layout. */
export interface TreeLink {
  /** The parent's id. */
  readonly from: string;
  /** The child's id. */
  readonly to: string;
  /** Edge of the parent the link leaves from, and of the child it reaches. */
  readonly start: Point;
  readonly end: Point;
}
/** A laid-out tree: every visible node's box, the links between them, and the whole extent. */
export interface TreeLayout {
  /** Placed nodes, by id. */
  readonly nodes: ReadonlyMap<string, LaidNode>;
  /** One link per visible parent-child pair. */
  readonly links: readonly TreeLink[];
  /** The box around every node. */
  readonly bounds: Box;
}
/**
 * Lay out one tree. The root's top-left (down) or left-middle (right/left) sits at the origin side;
 * call `translateLayout` to move it. Collapsed subtrees are simply not returned by `children`.
 */
export declare function layoutTree<N>(root: N, access: TreeAccess<N>, options?: Partial<TreeLayoutOptions>): TreeLayout;
/** Move every node and link by `d`. */
export declare function translateLayout(layout: TreeLayout, d: Point): TreeLayout;
/**
 * A balanced mind map: the root's children split into a right and a left half by subtree size
 * (first half right, as most tools do), each laid out sideways, the root centred between them.
 */
export declare function layoutMindMap<N>(root: N, access: TreeAccess<N>, options?: Partial<Omit<TreeLayoutOptions, "direction">> & {
  readonly balanced?: boolean;
}): TreeLayout;
/** Every direction arrow-key navigation can move in. */
export declare const NAV_DIRECTIONS: readonly ["up", "down", "left", "right"];
/** An arrow-key direction for moving between tree nodes. */
export type NavDirection = (typeof NAV_DIRECTIONS)[number];
/**
 * The node an arrow key moves to: the nearest laid-out node whose centre lies in that direction,
 * favouring nodes straight ahead over nodes off to the side. Null at the edge.
 */
export declare function nearestInDirection(layout: TreeLayout, fromId: string, dir: NavDirection): string | null;
/** A smooth link path: a cubic curve leaving and reaching along the layout's main axis. */
export declare function linkPath(link: TreeLink, vertical: boolean): string;
/** An elbow link (org charts): down, across, down. */
export declare function elbowPath(link: TreeLink): string;
//#endregion