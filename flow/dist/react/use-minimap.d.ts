import { FlowNode, Rect } from "../core/model.js";
import { PointerEvent } from "react";
//#region src/react/use-minimap.d.ts
/** Room the minimap leaves around the graph, in flow units. */
export declare const MINIMAP_PAD = 40;
/** The minimap hides on a pane narrower than this many minimap widths (a phone), where it would cover the graph. */
export declare const MINIMAP_MIN_PANE_RATIO = 2.4;
/** One node as the minimap draws it. */
export interface MiniMapNode {
  readonly node: FlowNode<unknown>;
  /** Box in minimap pixels. */
  readonly rect: Rect;
  readonly selected: boolean;
}
/** What `useMiniMap` returns: the minimap's size, node boxes, viewport outline and pointer handlers. */
export interface MiniMapModel {
  /** False on a pane too narrow for a minimap of this width. */
  readonly visible: boolean;
  readonly width: number;
  readonly height: number;
  readonly nodes: readonly MiniMapNode[];
  /** The visible area in minimap pixels, or undefined before the pane is measured. */
  readonly view: Rect | undefined;
  /** Spread on the minimap's root element (an `<svg>` or a `<div>`): click or drag to move the canvas. */
  readonly handlers: {
    readonly onPointerDown: (e: PointerEvent<Element>) => void;
    readonly onPointerMove: (e: PointerEvent<Element>) => void;
    readonly onPointerUp: () => void;
  };
}
/** Must be rendered inside `Flow.Root` (or `FlowCanvas`). */
export declare function useMiniMap({ width, height, minPaneRatio }?: {
  readonly width?: number;
  readonly height?: number;
  readonly minPaneRatio?: number;
}): MiniMapModel;
//#endregion