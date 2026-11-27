import { Graph, SizeMap, XY } from "./model.js";
//#region src/core/layout.d.ts
/** Auto-layout directions: `LR` places ranks as columns left to right, `TB` as rows top to bottom. */
export declare const LAYOUT_DIRECTIONS: readonly ["LR", "TB"];
/** One of `LAYOUT_DIRECTIONS`. */
export type LayoutDirection = (typeof LAYOUT_DIRECTIONS)[number];
/** Options of `layoutGraph`; each one left out takes the built-in default. */
export interface LayoutOptions {
  readonly direction?: LayoutDirection;
  /** Gap between ranks (columns in LR), in flow units. */
  readonly rankGap?: number;
  /** Gap between nodes inside a rank. */
  readonly nodeGap?: number;
  /** Crossing-reduction sweeps; each is one down and one up pass. */
  readonly sweeps?: number;
  /** Top-left of the laid-out graph. */
  readonly origin?: XY;
}
/** Rank of every node: 0 for sources, else one more than its deepest predecessor; cycles are broken first. */
export declare function rankNodes(nodeIds: readonly string[], edges: readonly {
  readonly source: string;
  readonly target: string;
}[]): Map<string, number>;
/**
 * The auto-layout seam: any function that returns the graph with new node positions.
 * `layoutGraph` is the default; a host can plug dagre, ELK, a force layout or its own.
 */
export type LayoutEngine<D> = (graph: Graph<D>, sizes: SizeMap, options?: LayoutOptions) => Graph<D>;
/** Positions for every node of `graph`; nodes keep their ids and data, only `position` changes. */
export declare function layoutGraph<D>(graph: Graph<D>, sizes: SizeMap, options?: LayoutOptions): Graph<D>;
//#endregion