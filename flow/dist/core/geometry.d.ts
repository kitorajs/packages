import { EdgeKind, FlowNode, FlowPort, PortSide, Rect, SizeMap, XY } from "./model.js";
//#region src/core/geometry.d.ts
/** The node's box in flow coordinates: fixed size, else measured, else the default. */
export declare function nodeRect(node: FlowNode<unknown>, sizes: SizeMap): Rect;
/** The side a port sits on: its own `side`, else `left` for inputs and `right` for outputs. */
export declare function portSide(port: FlowPort): PortSide;
/** Position of a port along its side, 0..1: its own `offset`, else spread evenly among the side's ports. */
export declare function portOffset(node: FlowNode<unknown>, port: FlowPort): number;
/** Where an edge meets a port, in flow coordinates. */
export declare function portPoint(node: FlowNode<unknown>, port: FlowPort, sizes: SizeMap): XY;
/** Unit vector pointing away from the node on a side. */
export declare function sideVector(side: PortSide): XY;
/** The centre point of a rect. */
export declare function center(r: Rect): XY;
/** Whether two rects overlap; rects that only touch do not. */
export declare function rectsIntersect(a: Rect, b: Rect): boolean;
/** Normalises a drag from `a` to `b` (any direction) into a rect. */
export declare function rectFromPoints(a: XY, b: XY): Rect;
/** Smallest rect holding every input rect, or undefined for none. */
export declare function boundsOf(rects: readonly Rect[]): Rect | undefined;
/** A drawable edge: the SVG path plus the point a label sits on. */
export interface EdgePath {
  readonly d: string;
  readonly label: XY;
}
/** The SVG path of an edge from `s` leaving through `sSide` to `t` entering through `tSide`. */
export declare function edgePath(kind: EdgeKind, s: XY, sSide: PortSide, t: XY, tSide: PortSide): EdgePath;
/** Orthogonal route: a stub out of each port, then one or two elbows between the stubs. */
export declare function stepPoints(s: XY, sSide: PortSide, t: XY, tSide: PortSide): XY[];
//#endregion