//#region src/core/model.d.ts
/** A point or vector in flow (world) coordinates unless a name says `screen`. */
export interface XY {
  readonly x: number;
  readonly y: number;
}
/** An axis-aligned box; `x`/`y` is the top-left corner. */
export interface Rect extends XY {
  readonly width: number;
  readonly height: number;
}
/** Which side of its node a port sits on; also the direction an edge leaves or enters it. */
export declare const PORT_SIDES: readonly ["left", "right", "top", "bottom"];
/** One of `PORT_SIDES`. */
export type PortSide = (typeof PORT_SIDES)[number];
/** `out` ports start edges, `in` ports end them; an edge always runs out → in. */
export declare const PORT_KINDS: readonly ["in", "out"];
/** One of `PORT_KINDS`. */
export type PortKind = (typeof PORT_KINDS)[number];
/** A connection point on a node. */
export interface FlowPort {
  /** Unique within its node (an input and an output may not share an id); edges name ports by it. */
  readonly id: string;
  readonly kind: PortKind;
  /** Defaults to `left` for inputs and `right` for outputs (a left-to-right flow). */
  readonly side?: PortSide;
  /** Position along the side, 0..1; when absent, ports on one side spread evenly. */
  readonly offset?: number;
  readonly label?: string;
  /** Free-form type tag (e.g. "table", "number"); `canConnect` refuses mismatched tags when both are set. */
  readonly dataType?: string;
  /** Most edges this port accepts; unlimited when absent. */
  readonly max?: number;
}
/** A box on the canvas. `type` picks the renderer; `data` is the host's payload. */
export interface FlowNode<D = unknown> {
  readonly id: string;
  readonly type?: string;
  readonly position: XY;
  readonly data: D;
  readonly ports?: readonly FlowPort[];
  /** Fixed size; when absent the rendered size is measured. */
  readonly width?: number;
  readonly height?: number;
  /** Excluded from drag, delete and connect. */
  readonly locked?: boolean;
}
/** How an edge is drawn. */
export declare const EDGE_KINDS: readonly ["bezier", "step", "straight"];
/** One of `EDGE_KINDS`. */
export type EdgeKind = (typeof EDGE_KINDS)[number];
/** A directed connection from one node's out port to another node's in port. */
export interface FlowEdge {
  readonly id: string;
  readonly source: string;
  readonly sourcePort: string;
  readonly target: string;
  readonly targetPort: string;
  readonly kind?: EdgeKind;
  readonly label?: string;
  /** Draw a moving dash, e.g. for data that is flowing right now. */
  readonly animated?: boolean;
}
/** The persisted part of a flow: what undo, redo, copy and save operate on. */
export interface Graph<D = unknown> {
  readonly nodes: readonly FlowNode<D>[];
  readonly edges: readonly FlowEdge[];
}
/** Pan and zoom: screen = flow × zoom + (x, y). */
export interface Viewport {
  readonly x: number;
  readonly y: number;
  readonly zoom: number;
}
/** The ids of the selected nodes and edges. */
export interface Selection {
  readonly nodes: readonly string[];
  readonly edges: readonly string[];
}
/** A selection with nothing in it. */
export declare const EMPTY_SELECTION: Selection;
/** Measured node sizes by id; kept outside history because they follow the DOM, not the user. */
export type SizeMap = Readonly<Record<string, {
  readonly width: number;
  readonly height: number;
}>>;
/** Size a node gets before it is measured, so layout and edges have something to work with. */
export declare const DEFAULT_NODE_SIZE: {
  readonly width: 168;
  readonly height: 56;
};
/** Everything the editor holds. `past`/`future` are graph snapshots for undo and redo. */
export interface FlowState<D = unknown> {
  /** The current nodes and edges. */
  readonly graph: Graph<D>;
  /** What is selected now. */
  readonly selection: Selection;
  /** The current pan and zoom. */
  readonly viewport: Viewport;
  /** Measured node sizes; not part of history. */
  readonly sizes: SizeMap;
  /** Earlier graphs, oldest first, for undo. */
  readonly past: readonly Graph<D>[];
  /** Undone graphs, for redo; cleared by any new change. */
  readonly future: readonly Graph<D>[];
}
/** How many undo steps are kept; older ones are dropped first. */
export declare const HISTORY_LIMIT = 100;
//#endregion