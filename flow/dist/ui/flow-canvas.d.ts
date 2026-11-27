import { FlowEdge, FlowNode, FlowPort } from "../core/model.js";
import { FlowCanvasOptions } from "../react/canvas-engine.js";
import { FlowBackground, NodeRenderProps } from "../react/parts.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/flow-canvas.d.ts
/** Every styled piece of the preset, for `classNames`. */
export declare const FLOW_CANVAS_PARTS: readonly ["pane", "background", "viewport", "edge", "edgePath", "edgeLabel", "connection", "guide", "node", "port", "marquee"];
/** One of `FLOW_CANVAS_PARTS`. */
export type FlowCanvasPart = (typeof FLOW_CANVAS_PARTS)[number];
export interface FlowCanvasProps<D> extends FlowCanvasOptions<D> {
  /** Draws a node's body; ports are drawn around it by the canvas. Defaults to `data.label` in a card. */
  readonly renderNode?: (props: NodeRenderProps<D>) => ReactNode;
  /** Extra classes for a port dot, e.g. a colour per `dataType`. */
  readonly portClassName?: (port: FlowPort, node: FlowNode<D>) => string | undefined;
  /** Extra classes for an edge's stroke. */
  readonly edgeClassName?: (edge: FlowEdge) => string | undefined;
  /**
   * Grid pattern behind the graph.
   * @default "dots"
   */
  readonly background?: FlowBackground;
  /**
   * Background pattern spacing in flow units.
   * @default 20
   */
  readonly backgroundGap?: number;
  /** Classes for the pane (the outer element). */
  readonly className?: string;
  /** Classes per piece, merged after the preset's own. */
  readonly classNames?: Partial<Record<FlowCanvasPart, string>>;
  /** Overlays drawn above the graph: `FlowControls`, `MiniMap`, `FlowPanel` or your own. */
  readonly children?: ReactNode;
}
/** Class for a moving dash on an edge stroke; `edgeClassName` can return it for edges that are live right now. */
export declare const FLOW_DASH_CLASS = "dk-flow-dash";
/** The preset's look, one entry per part. */
export declare const FLOW_CANVAS_CLASSES: Readonly<Record<FlowCanvasPart, string>>;
/** The styled canvas. Overlays (FlowControls, MiniMap, FlowPanel) go in `children`. */
export declare function FlowCanvas<D>({ renderNode, portClassName, edgeClassName, background, backgroundGap, className, classNames, children, ...options }: FlowCanvasProps<D>): import("react/jsx-runtime").JSX.Element;
//#endregion