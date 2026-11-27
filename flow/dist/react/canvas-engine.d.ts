import { FlowEdge, FlowNode, FlowPort, PortKind, PortSide, Rect, XY } from "../core/model.js";
import { EdgePath } from "../core/geometry.js";
import { Guide } from "../core/snap.js";
import { ConnectReason, PortRef } from "../core/connect.js";
import { FlowKeyBinding } from "../core/keys.js";
import { FlowMessages } from "../core/messages.js";
import { WheelMode } from "../dom/wheel.js";
import { FlowController } from "./use-flow.js";
import { ActivationConstraint } from "@kitora/dnd";
import { MouseEvent, PointerEvent, RefCallback } from "react";
//#region src/react/canvas-engine.d.ts
/** What dragging on empty canvas does: pan the view, or draw a selection marquee. */
export declare const DRAG_MODES: readonly ["pan", "select"];
/** One of `DRAG_MODES`. */
export type DragMode = (typeof DRAG_MODES)[number];
/** Behaviour options of a canvas; styling lives on the parts. */
export interface FlowCanvasOptions<D> {
  /** The controller from `useFlow` that holds the graph, selection and viewport. */
  readonly flow: FlowController<D>;
  /** Grid step dragged nodes snap to; 0 turns snapping off and alignment guides on. */
  readonly snapGrid?: number;
  /** Alignment guides while dragging (only when not snapping to a grid). */
  readonly guides?: boolean;
  /** What dragging on empty canvas does; the other mode is on Shift. Middle button always pans. */
  readonly dragMode?: DragMode;
  /** What the plain wheel does; the other is on Ctrl/⌘ (a trackpad pinch arrives as Ctrl+wheel). */
  readonly wheel?: WheelMode;
  /** Whether to fit the whole graph in view once the nodes are measured; until the user pans, zooms or edits, a pane resize refits. */
  readonly fitViewOnMount?: boolean;
  /** View only: pan, zoom, select and keyboard focus, but no moving, connecting or deleting. */
  readonly readOnly?: boolean;
  /** Called when a node is double-clicked, with that node. */
  readonly onNodeDoubleClick?: (node: FlowNode<D>) => void;
  /** Every connection dropped on a port, with the rule's verdict (`ok` when the edge was made). */
  readonly onConnectAttempt?: (reason: ConnectReason, from: PortRef, to: PortRef) => void;
  /** A connection dropped on empty canvas; `from` is where the drag began. */
  readonly onConnectToEmpty?: (from: PortRef, fromKind: PortKind, at: XY) => void;
  /** Accessible name of the canvas. */
  readonly label?: string;
  /**
   * Key-map adapter: the bindings the canvas registers with the keyboard kit; `rebindFlowKeys` edits it.
   * @default `FLOW_KEY_BINDINGS`
   */
  readonly keyBindings?: readonly FlowKeyBinding[];
  /** Wording of the live announcements; override any subset. */
  readonly messages?: Partial<FlowMessages>;
}
/**
 * Click-vs-drag per pointer kind, on the dnd kit's activation rule and numbers,
 * so a node feels like a sortable row. Touch uses a distance (not the dnd kit's
 * long-press) because the pane is `touch-action: none`: a finger never scrolls
 * the page here, so there is nothing to tell a drag apart from.
 */
export declare const FLOW_ACTIVATION: { readonly [K in "mouse" | "pen" | "touch"]: ActivationConstraint; };
/** Category the canvas commands show under in a keymap editor or cheatsheet. */
export declare const FLOW_KEY_CATEGORY = "Flow";
/** What a gesture in progress draws: the marquee box, alignment guides, the connection being dragged. */
export interface FlowPreview {
  readonly marquee?: Rect;
  readonly guides?: readonly Guide[];
  readonly connect?: {
    readonly from: PortRef;
    readonly fromKind: PortKind;
    readonly fromSide: PortSide;
    readonly to: XY;
    readonly target?: PortRef;
    readonly reason?: ConnectReason;
  };
}
/** A port's role in the connection being dragged; drives `data-*` attributes on the port. */
export interface PortState {
  /** The drag started here. */
  readonly source: boolean;
  /** The drag is snapped to this port. */
  readonly target: boolean;
  /** Would accept the dragged connection (true), would refuse it (false), or not in play (undefined). */
  readonly candidate: boolean | undefined;
}
/** An edge's drawn path and its two end points, in flow coordinates. */
export interface EdgeGeometry {
  readonly path: EdgePath;
  readonly source: XY;
  readonly target: XY;
}
/** Props the pane element spreads; every event the engine needs arrives here. */
export interface FlowPaneProps {
  /** Attaches the pane element to the engine. */
  readonly ref: RefCallback<HTMLDivElement>;
  /** ARIA role of the pane. */
  readonly role: "application";
  /** Spoken role description of the pane. */
  readonly "aria-roledescription": string;
  /** Accessible name of the pane: the canvas `label`, else "Flow editor". */
  readonly "aria-label": string;
  /** Makes the pane focusable so it receives key events. */
  readonly tabIndex: 0;
  /** Marks the element as the pane for the pointer engine. */
  readonly "data-flow-pane": "";
  /** Set while nodes are being dragged. */
  readonly "data-dragging": true | undefined;
  /** Set while a connection is being dragged. */
  readonly "data-connecting": true | undefined;
  /** Set when the canvas is read-only. */
  readonly "data-read-only": true | undefined;
  /** Starts a pan, drag, marquee or connection, depending on what the press hit. */
  readonly onPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  /** Moves the gesture in progress. */
  readonly onPointerMove: (e: PointerEvent<HTMLDivElement>) => void;
  /** Ends the gesture in progress. */
  readonly onPointerUp: (e: PointerEvent<HTMLDivElement>) => void;
  /** Cancels the gesture in progress. */
  readonly onPointerCancel: (e: PointerEvent<HTMLDivElement>) => void;
  /** Calls `onNodeDoubleClick` when the double-click landed on a node. */
  readonly onDoubleClick: (e: MouseEvent<HTMLDivElement>) => void;
}
/** What `useFlowCanvas` returns: the controller, gesture preview, focus, selection lookups and the props and refs the canvas parts spread. */
export interface FlowCanvasEngine<D> {
  readonly flow: FlowController<D>;
  readonly readOnly: boolean;
  readonly preview: FlowPreview;
  readonly focusedId: string | null;
  readonly announcement: string;
  /** Unique per canvas; prefix for SVG ids (edge markers). */
  readonly idPrefix: string;
  readonly nodeById: ReadonlyMap<string, FlowNode<D>>;
  readonly selectedNodes: ReadonlySet<string>;
  readonly selectedEdges: ReadonlySet<string>;
  readonly paneProps: FlowPaneProps;
  /** Ref for a node wrapper, so the node is measured and keyboard focus can reach it. */
  nodeRef(id: string): RefCallback<HTMLElement>;
  /** Call when a node wrapper itself receives focus. */
  focusNode(id: string): void;
  portState(node: FlowNode<D>, port: FlowPort): PortState;
  /** Path and end points of an edge, or undefined while one of its ports is missing. */
  edgeGeometry(edge: FlowEdge): EdgeGeometry | undefined;
  /** The path of the connection being dragged, and whether its current target refuses it. */
  connection(): {
    readonly d: string;
    readonly invalid: boolean;
  } | undefined;
}
/** The canvas engine with no markup: pointer gestures (pan, drag, marquee, connect, pinch), wheel zoom, key bindings, node measuring and live announcements. The `Flow.*` parts draw from it. */
export declare function useFlowCanvas<D>(options: FlowCanvasOptions<D>): FlowCanvasEngine<D>;
/**
 * Props for overlay chrome placed on the pane (panels, toolbars, minimaps, menus): the pointer
 * engine and wheel leave it alone (`data-flow-ui`), and the keyboard kit leaves its keys to its
 * own controls (`data-kb-owns="*"`), so a toolbar button still clicks on Space.
 */
export declare const FLOW_UI_PROPS: {
  readonly "data-flow-ui": "";
  readonly "data-kb-owns": "*";
};
/** The engine of the enclosing `Flow.Root`, for the parts. Write it with `provideEngine`, read it with `useFlowCanvasEngine`. */
export declare const FlowCanvasContext: import("react").Context<FlowCanvasEngine<unknown> | null>;
/** The context value for an engine of any node data type. */
export declare function provideEngine<D>(engine: FlowCanvasEngine<D>): FlowCanvasEngine<unknown>;
/**
 * The enclosing canvas engine. `D` is the node data type of the `flow` given to
 * `Flow.Root`; a part names it to get typed nodes in its render props.
 */
export declare function useFlowCanvasEngine<D = unknown>(): FlowCanvasEngine<D>;
//#endregion