import { EdgeKind, FlowNode, FlowState, Graph, Selection, Viewport, XY } from "../core/model.js";
import { ZoomLimits } from "../core/viewport.js";
import { LayoutEngine, LayoutOptions } from "../core/layout.js";
import { ConnectReason, ConnectValidator, PortRef } from "../core/connect.js";
import { FlowClipboard } from "../core/clipboard.js";
import { DataParser } from "../core/serialize.js";
import { FlowAction } from "../core/state.js";
//#region src/react/use-flow.d.ts
/**
 * Graph, selection and viewport are each controlled (pass the value and its
 * `on…Change`) or uncontrolled (pass a default, or nothing). The change
 * callbacks fire in both modes, so a host can also just observe.
 */
export interface UseFlowOptions<D> {
  /** Uncontrolled starting graph. Alias: `defaultGraph`. */
  readonly initial?: Graph<D>;
  readonly defaultGraph?: Graph<D>;
  /** Controlled graph; pair with `onGraphChange`. History still works: undo emits the previous graph. */
  readonly graph?: Graph<D>;
  readonly onGraphChange?: (graph: Graph<D>) => void;
  readonly defaultSelection?: Selection;
  /** Controlled selection; pair with `onSelectionChange`. */
  readonly selection?: Selection;
  readonly onSelectionChange?: (selection: Selection) => void;
  readonly defaultViewport?: Viewport;
  /** Controlled viewport; pair with `onViewportChange`. */
  readonly viewport?: Viewport;
  readonly onViewportChange?: (viewport: Viewport) => void;
  /** Kind given to edges created by dragging; each edge can override it. */
  readonly edgeKind?: EdgeKind;
  /** Extra connection rule on top of the built-in ones. */
  readonly validate?: ConnectValidator<D>;
  readonly zoomLimits?: ZoomLimits;
  /** Clipboard adapter; default: in-memory, mirrored to the system clipboard as JSON. */
  readonly clipboard?: FlowClipboard<D>;
  /**
   * Auto-layout adapter used by `layout()`.
   * @default `layoutGraph`
   */
  readonly layout?: LayoutEngine<D>;
}
/** The part of the controller that does not depend on the node data type; what the minimap and controls use. */
export interface FlowViewApi {
  readonly state: FlowState<unknown>;
  readonly zoomLimits: ZoomLimits;
  readonly edgeKind: EdgeKind;
  readonly canUndo: boolean;
  readonly canRedo: boolean;
  setViewport(viewport: Viewport): void;
  zoomBy(factor: number): void;
  zoomTo(zoom: number): void;
  fitView(options?: {
    readonly nodes?: readonly string[];
    readonly padding?: number;
  }): void;
  undo(): void;
  redo(): void;
  /** The canvas element's size, or 0×0 before it mounts. */
  paneSize(): {
    readonly width: number;
    readonly height: number;
  };
  /** A viewport (client) point in flow units, e.g. where an outside drag was dropped; the point unchanged before the canvas mounts. */
  clientToFlow(point: XY): XY;
  /** A flow point in viewport (client) coordinates, e.g. to anchor a popover at a node or a drop. */
  flowToClient(point: XY): XY;
  /** Called by the canvas; hosts never need it. */
  attachPane(el: HTMLElement | null): void;
}
/** The editor handle `useFlow` returns: the state, `dispatch`, and commands for connecting, editing, clipboard, history and the view. */
export interface FlowController<D> extends FlowViewApi {
  readonly state: FlowState<D>;
  dispatch(action: FlowAction<D>): void;
  /** Joins two ports (either order) when the rules allow it; returns why not otherwise. */
  connect(a: PortRef, b: PortRef): ConnectReason;
  check(a: PortRef, b: PortRef): ConnectReason;
  addNode(node: FlowNode<D>, select?: boolean): void;
  updateNodeData(id: string, update: (data: D) => D, history?: boolean): void;
  deleteSelection(): number;
  copy(): number;
  cut(): number;
  paste(): number;
  duplicate(): number;
  layout(options?: LayoutOptions): void;
  toJSON(): string;
  load(text: string, parseData: DataParser<D>): {
    readonly ok: true;
  } | {
    readonly ok: false;
    readonly error: string;
  };
  /** Current state without waiting for a render; for event handlers. */
  current(): FlowState<D>;
}
/** Fit view runs before nodes are measured on first paint; the canvas retries it once sizes arrive. */
export declare function useFlow<D>(options: UseFlowOptions<D>): FlowController<D>;
/** Lets overlays (minimap, controls, panels) inside a `FlowCanvas` reach its controller. */
export declare const FlowContext: import("react").Context<FlowViewApi | null>;
/** The view API of the enclosing `FlowCanvas`, for overlays such as the minimap, controls and panels; throws outside a canvas. */
export declare function useFlowView(): FlowViewApi;
/** Default step for the zoom buttons and keys, re-exported for hosts that build their own. */
export declare const FLOW_ZOOM_STEP = 1.2;
//#endregion