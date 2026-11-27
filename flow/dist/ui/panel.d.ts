import { FlowNode } from "../core/model.js";
import { ReactNode } from "react";
//#region src/ui/panel.d.ts
/** Where an overlay panel can be pinned on the canvas. */
export declare const PANEL_POSITIONS: readonly ["top-left", "top-center", "top-right", "bottom-left", "bottom-center", "bottom-right"];
/** One of `PANEL_POSITIONS`. */
export type PanelPosition = (typeof PANEL_POSITIONS)[number];
/** A box pinned to a corner or edge of the canvas. */
export declare function FlowPanel({ position, className, children }: {
  /**
   * Corner or edge the panel is pinned to.
   * @default "top-left"
   */
  readonly position?: PanelPosition;
  /** Classes for the panel box. */
  readonly className?: string;
  /** The panel's content. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The panel surface every overlay shares. */
export declare const PANEL_SURFACE = "rounded-lg border bg-background/95 shadow-sm backdrop-blur supports-[backdrop-filter]:bg-background/80";
/** Ways the `FlowControls` buttons can be laid out. */
export declare const CONTROL_ORIENTATIONS: readonly ["vertical", "horizontal"];
/** One of `CONTROL_ORIENTATIONS`. */
export type ControlOrientation = (typeof CONTROL_ORIENTATIONS)[number];
export interface FlowControlsProps {
  /**
   * Corner or edge the controls are pinned to.
   * @default "bottom-left"
   */
  readonly position?: PanelPosition;
  /**
   * Whether to add undo and redo buttons.
   * @default false
   */
  readonly history?: boolean;
  /**
   * Whether the buttons stack in a column or sit in a row.
   * @default "vertical"
   */
  readonly orientation?: ControlOrientation;
  /** Classes for the toolbar surface. */
  readonly className?: string;
  /** Classes per piece: the panel, the toolbar, each button, the zoom level and the history separator. */
  readonly classNames?: Partial<Record<"panel" | "toolbar" | "button" | "zoom" | "separator", string>>;
  /** Extra buttons after the built-in ones (build them on `useFlowView`). */
  readonly children?: ReactNode;
}
/** Zoom in, zoom out, the zoom level (click: 100%), fit view, and optionally undo / redo. */
export declare function FlowControls({ position, history, orientation, className, classNames, children }: FlowControlsProps): import("react/jsx-runtime").JSX.Element;
export interface MiniMapProps {
  /**
   * Corner or edge the minimap is pinned to.
   * @default "bottom-right"
   */
  readonly position?: PanelPosition;
  /**
   * Width of the minimap, in px.
   * @default 180
   */
  readonly width?: number;
  /**
   * Height of the minimap, in px.
   * @default 120
   */
  readonly height?: number;
  /** Fill class for a node's box, e.g. by its type. */
  readonly nodeClassName?: (node: FlowNode<unknown>) => string | undefined;
  /** Classes for the minimap surface. */
  readonly className?: string;
  /** Classes per piece: the panel, node boxes, selected node boxes, the mask outside the view and the view outline. */
  readonly classNames?: Partial<Record<"panel" | "node" | "nodeSelected" | "mask" | "view", string>>;
}
/** The whole graph in miniature with the visible area outlined. Click or drag in it to move there. Built on `useMiniMap`. */
export declare function MiniMap({ position, width, height, nodeClassName, className, classNames }: MiniMapProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion