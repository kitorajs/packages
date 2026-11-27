import { FlowEdge, FlowNode, FlowState, Graph, SizeMap, Viewport, XY } from "./model.js";
//#region src/core/state.d.ts
/** How a select action combines with the current selection: replace it, add to it, or toggle each id. */
export declare const SELECT_MODES: readonly ["replace", "add", "toggle"];
/** One of `SELECT_MODES`. */
export type SelectMode = (typeof SELECT_MODES)[number];
/** Every change the editor can make, one per user action; pass it to `flowReducer`. */
export type FlowAction<D> = {
  readonly type: "viewport";
  readonly viewport: Viewport;
} | {
  readonly type: "select";
  readonly nodes?: readonly string[];
  readonly edges?: readonly string[];
  readonly mode: SelectMode;
} | {
  readonly type: "selectAll";
} | {
  readonly type: "clearSelection";
} | {
  readonly type: "checkpoint";
} | {
  readonly type: "move";
  readonly positions: Readonly<Record<string, XY>>;
} | {
  readonly type: "nudge";
  readonly ids: readonly string[];
  readonly delta: XY;
} | {
  readonly type: "connect";
  readonly edge: FlowEdge;
} | {
  readonly type: "add";
  readonly nodes: readonly FlowNode<D>[];
  readonly edges?: readonly FlowEdge[];
  readonly select?: boolean;
} | {
  readonly type: "remove";
  readonly nodes: readonly string[];
  readonly edges: readonly string[];
} | {
  readonly type: "removeSelection";
} | {
  readonly type: "updateNode";
  readonly id: string;
  readonly update: (node: FlowNode<D>) => FlowNode<D>;
  readonly history?: boolean;
} | {
  readonly type: "updateEdge";
  readonly id: string;
  readonly update: (edge: FlowEdge) => FlowEdge;
  readonly history?: boolean;
} | {
  readonly type: "setGraph";
  readonly graph: Graph<D>;
  readonly history?: boolean;
  readonly viewport?: Viewport;
} | {
  readonly type: "measure";
  readonly sizes: SizeMap;
} | {
  readonly type: "undo";
} | {
  readonly type: "redo";
};
/** A fresh editor state for `graph`: nothing selected, no sizes, empty history. */
export declare function createFlowState<D>(graph: Graph<D>, viewport?: Viewport): FlowState<D>;
/** Removes nodes and edges, plus every edge touching a removed node. Locked nodes stay. */
export declare function removeFromGraph<D>(graph: Graph<D>, nodeIds: readonly string[], edgeIds: readonly string[]): Graph<D>;
/** The editor reducer: applies one action and returns the next state, recording graph changes for undo. */
export declare function flowReducer<D>(state: FlowState<D>, action: FlowAction<D>): FlowState<D>;
//#endregion