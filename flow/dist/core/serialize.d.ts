import { Graph, Viewport } from "./model.js";
//#region src/core/serialize.d.ts
/** Current document version; bump it and add a migration when the shape changes. */
export declare const FLOW_DOC_VERSION = 1;
/** A saved flow: the versioned JSON shape `stringifyFlow` writes and `parseFlow` reads. */
export interface FlowDocument<D = unknown> {
  readonly version: typeof FLOW_DOC_VERSION;
  readonly graph: Graph<D>;
  readonly viewport?: Viewport;
}
/** Wraps a graph and an optional viewport in a versioned document. */
export declare function toDocument<D>(graph: Graph<D>, viewport?: Viewport): FlowDocument<D>;
/** The graph and optional viewport as a pretty-printed JSON document. */
export declare function stringifyFlow<D>(graph: Graph<D>, viewport?: Viewport): string;
/** Result of a load: the document, or the first problem found with its JSON path. */
export type ParseResult<D> = {
  readonly ok: true;
  readonly doc: FlowDocument<D>;
} | {
  readonly ok: false;
  readonly error: string;
};
/** Turns a node's raw `data` into the host's type; return undefined to reject the node. */
export type DataParser<D> = (raw: unknown) => D | undefined;
/** Parses and validates a JSON document; `parseData` checks each node's `data`. Returns the document or the first problem with its JSON path. */
export declare function parseFlow<D>(text: string, parseData: DataParser<D>): ParseResult<D>;
/** Validates an already-parsed value as a flow document, the same way `parseFlow` does. */
export declare function parseFlowValue<D>(raw: unknown, parseData: DataParser<D>): ParseResult<D>;
//#endregion