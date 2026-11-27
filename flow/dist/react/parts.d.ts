import { FlowEdge, FlowNode, FlowPort } from "../core/model.js";
import { EdgePath } from "../core/geometry.js";
import { FlowCanvasOptions, PortState } from "./canvas-engine.js";
import { CSSProperties, ReactNode } from "react";
//#region src/react/parts.d.ts
/** Joins class names, skipping empty ones (the parts stay free of any styling library). */
export declare function cx(...parts: readonly (string | false | null | undefined)[]): string | undefined;
export interface FlowRootProps<D> extends FlowCanvasOptions<D> {
  /** Class on the pane element. */
  readonly className?: string;
  /** Inline styles merged over the pane's structural ones. */
  readonly style?: CSSProperties;
  /** The layer parts and overlays. */
  readonly children?: ReactNode;
}
/** The pane: owns pointer, wheel and key input, and provides the engine to every part inside it. */
declare function Root<D>({ className, style, children, ...options }: FlowRootProps<D>): import("react/jsx-runtime").JSX.Element;
/** Grid patterns the canvas background can draw. */
export declare const BACKGROUNDS: readonly ["dots", "lines", "none"];
/** One of `BACKGROUNDS`. */
export type FlowBackground = (typeof BACKGROUNDS)[number];
export interface FlowBackgroundProps {
  /**
   * Grid pattern; `none` renders nothing.
   * @default "dots"
   */
  readonly variant?: FlowBackground;
  /**
   * Pattern spacing in flow units; it scales and scrolls with the viewport.
   * @default 20
   */
  readonly gap?: number;
  /**
   * Pattern colour: the `--flow-grid` CSS variable, then currentColor.
   * @default "var(--flow-grid, currentColor)"
   */
  readonly color?: string;
  /** Class on the background layer. */
  readonly className?: string;
}
/** The dot or line grid behind the graph, moving with pan and zoom. */
declare function Background({ variant, gap, color, className }: FlowBackgroundProps): import("react/jsx-runtime").JSX.Element | null;
/** The transformed layer: everything inside is in flow units. */
declare function Viewport({ className, children }: {
  /** Class on the transformed layer. */
  readonly className?: string;
  /** The layers drawn in flow units: edges, nodes, guides and the rest. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface EdgeRenderProps {
  /** The edge being drawn. */
  readonly edge: FlowEdge;
  /** Its SVG path and label point. */
  readonly path: EdgePath;
  /** Whether the edge is selected. */
  readonly selected: boolean;
  /** `url(#…)` of the arrow marker for this edge's state. */
  readonly markerEnd: string;
}
/** Parts of `Flow.Edges` that `classNames` can style. */
export type EdgePart = "edge" | "hitArea" | "path" | "marker" | "markerSelected";
export interface FlowEdgesProps {
  /** Class on the edges' SVG layer. */
  readonly className?: string;
  /** Classes per part: edge group, hit area, visible path and the two arrow markers. */
  readonly classNames?: Partial<Record<EdgePart, string>>;
  /** Extra classes for one edge's visible path, from its data and state. */
  readonly pathClassName?: (edge: FlowEdge, selected: boolean) => string | undefined;
  /** Draws what sits inside an edge's hit group; default: a wide transparent hit path and the visible path with an arrow. */
  readonly renderEdge?: (props: EdgeRenderProps) => ReactNode;
  /**
   * Width of the invisible hit path, in flow units.
   * @default 14
   */
  readonly hitWidth?: number;
}
/** Every edge as an SVG path; each `<g>` carries `data-flow-edge`, `data-selected` and `data-animated`. */
declare function Edges({ className, classNames, pathClassName, renderEdge, hitWidth }: FlowEdgesProps): import("react/jsx-runtime").JSX.Element;
/** The connection being dragged from a port; `data-invalid` when its snapped target refuses it. */
declare function ConnectionLine({ className, render }: {
  /** Class on the default dashed path. */
  readonly className?: string;
  /** Draws the line yourself from its path `d` and whether its target refuses it. */
  readonly render?: (props: {
    readonly d: string;
    readonly invalid: boolean;
  }) => ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** Alignment guides while a node is dragged without a grid; one screen pixel wide at any zoom. */
declare function Guides({ className }: {
  /** Class on each guide line. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Labels at each labelled edge's midpoint; clicking one selects the edge. */
declare function EdgeLabels({ className, render }: {
  /** Class on each label element. */
  readonly className?: string;
  /** Draws a label's content from its edge and whether it is selected; default the edge's `label` text. */
  readonly render?: (props: {
    readonly edge: FlowEdge;
    readonly selected: boolean;
  }) => ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface NodeRenderProps<D> {
  /** The node being drawn. */
  readonly node: FlowNode<D>;
  /** Whether the node is selected. */
  readonly selected: boolean;
  /** Whether the node has keyboard focus. */
  readonly focused: boolean;
}
export interface PortRenderProps<D> {
  /** The node the port belongs to. */
  readonly node: FlowNode<D>;
  /** The port being drawn. */
  readonly port: FlowPort;
  /** The port's role in the connection being dragged. */
  readonly state: PortState;
}
/** Parts of `Flow.Nodes` that `classNames` can style. */
export type NodePart = "node" | "port";
export interface FlowNodesProps<D> {
  /** Draws a node's body; ports are drawn around it. Default: the node's `data.label` (or id) as text. */
  readonly render?: (props: NodeRenderProps<D>) => ReactNode;
  /** Classes per part: every node wrapper and every port dot. */
  readonly classNames?: Partial<Record<NodePart, string>>;
  /** Extra classes for one node wrapper. */
  readonly nodeClassName?: (node: FlowNode<D>, selected: boolean) => string | undefined;
  /** Extra classes for one port dot, e.g. a colour per `dataType`. */
  readonly portClassName?: (port: FlowPort, node: FlowNode<D>) => string | undefined;
  /** Content inside a port dot (an icon, a count); the dot itself stays the hit target. */
  readonly renderPort?: (props: PortRenderProps<D>) => ReactNode;
}
/** Default body when no `render` is given. */
export declare function nodeLabel(node: FlowNode<unknown>): string;
/**
 * Every node as a focusable wrapper (`data-flow-node`, `data-selected`, `data-focused`,
 * `data-locked`) with its body and port dots (`data-flow-port`, `data-port-kind`,
 * `data-port-side`, `data-source`, `data-target`, `data-candidate`).
 */
declare function Nodes<D>({ render, classNames, nodeClassName, portClassName, renderPort }: FlowNodesProps<D>): import("react/jsx-runtime").JSX.Element;
/** The marquee box while selecting by drag. */
declare function Marquee({ className }: {
  /** Class on the marquee box. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The polite live region that reads out moves, connections, deletes and history. */
declare function Announcer({ className }: {
  /** Class on the live region; without one it is visually hidden. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The compound canvas: `<Flow.Root>` with the layer parts inside. */
export declare const Flow: {
  readonly Root: typeof Root;
  readonly Background: typeof Background;
  readonly Viewport: typeof Viewport;
  readonly Edges: typeof Edges;
  readonly ConnectionLine: typeof ConnectionLine;
  readonly Guides: typeof Guides;
  readonly EdgeLabels: typeof EdgeLabels;
  readonly Nodes: typeof Nodes;
  readonly Marquee: typeof Marquee;
  readonly Announcer: typeof Announcer;
};
//#endregion
export {};