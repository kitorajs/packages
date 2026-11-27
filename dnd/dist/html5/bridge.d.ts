import { DragSource, DraggableSpec } from "../core/types.js";
import { DomDnd, ElementSpec } from "../dom/dom-dnd.js";
import { NativeDragInfo, NativeFilter, NativeKind, NativePayload } from "./payload.js";
//#region src/html5/bridge.d.ts
/** The id of the transient source an inbound drag registers; never collides with an app id that avoids the `dnd:` prefix. */
export declare const NATIVE_SOURCE_ID = "dnd:native";
/** `MoveOp.from.container` of an inbound drop: the outside world. */
export declare const NATIVE_CONTAINER = "dnd:external";
/** The default source `type` of an inbound drag, for targets' `accepts` lists (D56). */
export declare const NATIVE_TYPE = "native";
/**
 * The private `DataTransfer` type every outbound drag sets: Firefox starts no
 * drag without data (D141), and it tells the bridge's own drag apart from an
 * external one.
 */
export declare const NATIVE_PRIVATE_MIME = "application/x-dnd-kit-source";
/**
 * How long a leave with no in-page `relatedTarget` waits for the next
 * `dragover` before the drag counts as gone (D140). Browsers repeat `dragover`
 * every ~50 ms while the pointer is over the page, even standing still.
 */
export declare const LEAVE_GRACE_MS = 200;
/** The `dropEffect` values a target can ask for. */
export type NativeDropEffect = "copy" | "move" | "link";
/**
 * An inbound drag as the engine's source data sees it. `info()` is what a
 * target may decide on during the drag; `payload()` is null until the drop and
 * then holds what was dropped, already read, when `acceptDrop` and `onMove` run.
 */
export interface NativeDrag {
  info(): NativeDragInfo;
  payload(): NativePayload | null;
}
/** True when `value` is a bridge `NativeDrag`: how `onMove` and `accept` tell a native drag from an in-page one. */
export declare function isNativeDrag(value: unknown): value is NativeDrag;
/** The native drag behind `source`, or null for an in-page drag. */
export declare function nativeDragOf<TData>(source: DragSource<TData>): NativeDrag | null;
/** The accept rules `nativeTarget` builds, spread into a droppable spec. */
export interface NativeTargetRules<TData> {
  readonly accept: (source: DragSource<TData>) => boolean;
  readonly acceptDrop: (source: DragSource<TData>) => boolean;
}
/**
 * A target's rules for native drags from a filter: during the drag it takes
 * what `acceptsInfo` allows (reject feedback otherwise), and at drop it refuses
 * (reason `invalid`) when `filterPayload` leaves nothing. In-page drags go to
 * `otherwise`, default "take".
 */
export declare function nativeTarget<TData>(filter?: NativeFilter, otherwise?: (source: DragSource<TData>) => boolean): NativeTargetRules<TData>;
/** `attachNativeBridge` options. */
export interface NativeBridgeOptions<TData> {
  /** The engine source's data for an inbound drag; with `TData = Item | NativeDrag` it is `(drag) => drag`. */
  readonly data: (drag: NativeDrag) => TData;
  /** Source `type` of inbound drags, matched by targets' `accepts`; default `native`. */
  readonly type?: string;
  /** Kinds the bridge picks up at all; other external drags are left to the browser. Default every kind. */
  readonly kinds?: readonly NativeKind[];
  /** The cursor over an accepting target on an inbound drag; default `copy` (the OS keeps its file). */
  readonly dropEffect?: NativeDropEffect;
  /** Draw the presentation layer's drop indicator on the target; default true. */
  readonly indicator?: boolean;
  /** False forces the indicator's measured path. */
  readonly anchor?: boolean;
  /** See `LEAVE_GRACE_MS`. */
  readonly leaveGraceMs?: number;
}
/** What `setDragImage` takes: an element in the document (Safari draws nothing otherwise) and the grab point inside it. */
export interface NativeDragImage {
  readonly element: Element;
  readonly x: number;
  readonly y: number;
}
/** `nativeDraggable` options. */
export interface NativeDraggableOptions {
  /** A custom bitmap source (D20); default the browser's snapshot of the element. */
  readonly dragImage?: (el: HTMLElement) => NativeDragImage | null;
}
/** The direction of the bridge drag in progress. */
export type NativeDirection = "inbound" | "outbound";
/** The live bridge. */
export interface NativeBridge<TData> {
  /** Makes `el` drag through HTML5 DnD with the browser's drag image (D20); returns the unregister. */
  nativeDraggable(el: HTMLElement, spec: ElementSpec<DraggableSpec<TData>>, options?: NativeDraggableOptions): () => void;
  /** The bridge drag in progress, if any. */
  active(): NativeDirection | null;
  /** Ends any bridge drag, removes every listener, marker and the indicator. */
  destroy(): void;
}
/** Wires native drag events on `dnd`'s document to its engine; see the file header. */
export declare function attachNativeBridge<TData>(dnd: DomDnd<TData>, options: NativeBridgeOptions<TData>): NativeBridge<TData>;
//#endregion