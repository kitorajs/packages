//#region src/dom/hit.d.ts
/** What a pointer press landed on: overlay UI, a port, a node (and whether on a control inside it), an edge, or the empty pane. */
export type FlowHit = {
  readonly type: "ui";
} | {
  readonly type: "port";
  readonly node: string;
  readonly port: string;
} | {
  readonly type: "node";
  readonly node: string;
  readonly element: HTMLElement;
  readonly onControl: boolean;
} | {
  readonly type: "edge";
  readonly edge: string;
} | {
  readonly type: "pane";
};
/** Classifies an event target; anything outside a node, port, edge or overlay is the pane. */
export declare function flowHit(target: EventTarget | null): FlowHit;
/** The node id of the closest node wrapper around a target, if any. */
export declare function nodeIdAt(target: EventTarget | null): string | undefined;
//#endregion