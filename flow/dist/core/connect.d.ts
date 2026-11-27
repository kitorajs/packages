import { EdgeKind, FlowEdge, FlowNode, FlowPort, Graph } from "./model.js";
//#region src/core/connect.d.ts
/** One side of a prospective edge. */
export interface PortRef {
  readonly node: string;
  readonly port: string;
}
/** Why a connection was refused; `ok` when it was not. */
export declare const CONNECT_REASONS: readonly ["ok", "missing", "same-node", "direction", "duplicate", "type", "full", "locked", "custom"];
/** One of `CONNECT_REASONS`: `ok`, or the rule that refused a connection. */
export type ConnectReason = (typeof CONNECT_REASONS)[number];
/** A host rule run after the built-in ones; return false to refuse the connection (reported as `custom`). */
export type ConnectValidator<D> = (source: PortRef, target: PortRef, graph: Graph<D>) => boolean;
/** The port with id `portId` on `node`, or undefined when the node or port does not exist. */
export declare function findPort(node: FlowNode<unknown> | undefined, portId: string): FlowPort | undefined;
/** Orders a drag that may have started on either end into out → in; undefined when both ends are the same kind. */
export declare function orient(a: PortRef, b: PortRef, graph: Graph<unknown>): {
  source: PortRef;
  target: PortRef;
} | undefined;
/** Checks the built-in rules (existence, lock, self loop, direction, duplicate, data type, capacity), then `validate`; returns `ok` or why the edge is refused. */
export declare function canConnect<D>(source: PortRef, target: PortRef, graph: Graph<D>, validate?: ConnectValidator<D>): ConnectReason;
/** The id a new edge between two ports gets; unique against `taken`. */
export declare function edgeId(source: PortRef, target: PortRef, taken: ReadonlySet<string>): string;
/** The edge from `source` to `target`, with an id unique against `taken` and the `kind` when given. */
export declare function makeEdge(source: PortRef, target: PortRef, taken: ReadonlySet<string>, kind?: EdgeKind): FlowEdge;
/** `base` if free, else `base-2`, `base-3`, … */
export declare function uniqueId(base: string, taken: ReadonlySet<string>): string;
//#endregion