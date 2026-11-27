import { Box, Point } from "./geometry.js";
import { PathShape, Shape, ShapeStyle } from "./shapes.js";
import { BoardDoc } from "./doc.js";
import { History } from "./history.js";
import { Camera, ZoomLimits } from "./camera.js";
import { ResizeHandle } from "./transform.js";
import { TextMeasurer } from "./text.js";
import { BoardCommand } from "./keys.js";
//#region src/core/board.d.ts
/** Every tool, in toolbar order. */
export declare const TOOLS: readonly ["select", "hand", "rect", "ellipse", "diamond", "line", "arrow", "text", "sticky", "draw"];
/** One of the board's tools (`TOOLS`): select, hand, a shape kind, text, sticky or the pen. */
export type Tool = (typeof TOOLS)[number];
/** Screen-pixel sizes of the selection chrome; the hit test divides them by the zoom. */
export declare const HANDLE_PX = 8;
/** How far the rotate knob sits above the selection's top edge, in screen pixels. */
export declare const ROTATE_OFFSET_PX = 22;
/** How close (screen pixels) the pointer must come to a thin shape or a handle to hit it. */
export declare const HIT_TOLERANCE_PX = 6;
/** Sizes a click (no drag) gives each creating tool, in world units. */
export declare const CLICK_SIZES: { readonly [K in "rect" | "ellipse" | "diamond" | "sticky" | "line" | "arrow"]: {
  readonly w: number;
  readonly h: number;
}; };
/** Room left around content by "zoom to fit", clear of the floating controls. */
export declare const FIT_PADDING_PX = 64;
/** A drag shorter than this (screen px) counts as a click. */
export declare const CLICK_SLOP_PX = 3;
/** Pasted and duplicated shapes land this far from their source. */
export declare const PASTE_OFFSET = 16;
/** What the pointer is over. */
export type BoardTarget = {
  readonly type: "canvas";
} | {
  readonly type: "shape";
  readonly id: string;
} | {
  readonly type: "handle";
  readonly handle: ResizeHandle;
} | {
  readonly type: "rotate";
} | {
  readonly type: "endpoint";
  readonly index: number;
};
/** The gesture in progress. Snapshots are the shapes as they were when it began. */
export type Interaction = {
  readonly type: "idle";
} | {
  readonly type: "pan";
  readonly start: Point;
  readonly camera: Camera;
} | {
  readonly type: "marquee";
  readonly origin: Point;
  readonly current: Point;
  readonly base: ReadonlySet<string>;
} | {
  readonly type: "move";
  readonly start: Point;
  readonly originals: readonly Shape[];
  readonly before: BoardDoc;
} | {
  readonly type: "resize";
  readonly handle: ResizeHandle;
  readonly originals: readonly Shape[];
  readonly before: BoardDoc;
} | {
  readonly type: "rotate";
  readonly pivot: Point;
  readonly start: Point;
  readonly base: number;
  readonly originals: readonly Shape[];
  readonly before: BoardDoc;
} | {
  readonly type: "endpoint";
  readonly index: number;
  readonly original: PathShape;
  readonly before: BoardDoc;
} | {
  readonly type: "create";
  readonly kind: "rect" | "ellipse" | "diamond" | "sticky" | "line" | "arrow";
  readonly origin: Point;
  readonly screen: Point;
  readonly id: string;
  readonly before: BoardDoc;
} | {
  readonly type: "draw";
  readonly id: string;
  readonly raw: readonly Point[];
  readonly before: BoardDoc;
};
export interface BoardState {
  /** The document with its undo and redo stacks; `present` is the current document. */
  readonly history: History<BoardDoc>;
  /** Ids of the selected shapes. */
  readonly selection: ReadonlySet<string>;
  /** The viewport's pan and zoom. */
  readonly camera: Camera;
  /** The active tool. */
  readonly tool: Tool;
  /** Keep the tool after creating a shape (the toolbar lock). */
  readonly toolLocked: boolean;
  /** Style for new shapes; the style panel also applies it to the selection. */
  readonly style: ShapeStyle;
  /** The pointer gesture in progress, `idle` between gestures. */
  readonly interaction: Interaction;
  /** The shape whose text is being edited, or null. */
  readonly editingId: string | null;
  /** What the idle pointer is over, for the cursor and hover outline. */
  readonly hover: BoardTarget;
}
/** One pointer event in board terms. */
export interface BoardPointer {
  readonly world: Point;
  readonly screen: Point;
  readonly shift: boolean;
  readonly alt: boolean;
  readonly mod: boolean;
  /** 0 primary, 1 middle, 2 secondary. */
  readonly button: number;
  /** Space is held (temporary hand). */
  readonly panKey?: boolean;
}
/** Options for `createBoardStore`: the starting document, camera, tool and style, plus id, measuring and policy hooks. */
export interface BoardOptions {
  readonly doc?: BoardDoc;
  readonly camera?: Camera;
  readonly tool?: Tool;
  readonly style?: ShapeStyle;
  /** Mint ids for new shapes and groups (default: short random strings). */
  readonly createId?: () => string;
  readonly measurer?: TextMeasurer;
  readonly historyLimit?: number;
  readonly zoomLimits?: ZoomLimits;
  /** Live smoothing of the pen, 0–0.95. */
  readonly streamline?: number;
  /** Return false to refuse a shape the user is about to add (policies, quotas, read-only boards). */
  readonly canAdd?: (shape: Shape) => boolean;
}
/** Called after every board state change, with the new state and the one before it. */
export type BoardListener = (state: BoardState, prev: BoardState) => void;
/** The board engine `createBoardStore` returns: read and subscribe to its state, feed it pointer events, and run commands. */
export interface BoardStore {
  getState(): BoardState;
  subscribe(listener: BoardListener): () => void;
  /** The current document. */
  doc(): BoardDoc;
  selectedShapes(): Shape[];
  hitTest(world: Point): BoardTarget;
  pointerDown(p: BoardPointer): void;
  pointerMove(p: BoardPointer): void;
  pointerUp(p: BoardPointer): void;
  /** Abort the gesture in progress and restore what it changed. */
  cancel(): void;
  doubleClick(world: Point): void;
  setTool(tool: Tool): void;
  setToolLocked(locked: boolean): void;
  /** Merge into the style for new shapes and apply to the selection (one undo step). */
  setStyle(patch: Partial<ShapeStyle>): void;
  select(ids: Iterable<string>): void;
  /** Replace the document without an undo step (controlled mode, loading a file). */
  setDoc(doc: BoardDoc, options?: {
    readonly record?: boolean;
    readonly camera?: Camera;
  }): void;
  /** Change the document as one undo step. */
  change(fn: (doc: BoardDoc) => BoardDoc): void;
  setCamera(camera: Camera): void;
  zoomBy(factor: number, at: Point): void;
  zoomToFit(viewport: {
    readonly w: number;
    readonly h: number;
  }): void;
  startEditing(id: string): void;
  commitText(id: string, text: string): void;
  stopEditing(): void;
  nudge(dx: number, dy: number): void;
  run(command: BoardCommand, viewport?: {
    readonly w: number;
    readonly h: number;
  }): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
}
/** The box and rotation the selection chrome draws around, or null with nothing selected. */
export declare function selectionFrame(shapes: readonly Shape[]): {
  readonly box: Box;
  readonly rotation: number;
} | null;
/** Where the rotate knob sits for a frame at `zoom`. */
export declare function rotateKnob(frame: {
  readonly box: Box;
  readonly rotation: number;
}, zoom: number): Point;
/** Create a framework-free board engine (document, history, selection, camera, tool and pointer state machine). */
export declare function createBoardStore(options?: BoardOptions): BoardStore;
//#endregion