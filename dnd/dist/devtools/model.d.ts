import { Point } from "../core/geometry.js";
import { Collision, CollisionDetector } from "../core/collision.js";
import { MoveOp } from "../core/moves.js";
import { DndMonitor, DragEndEvent, DragSource, DragState } from "../core/types.js";
//#region src/devtools/model.d.ts
/** The monitor events the timeline records; `move` is left out on purpose (one per frame would drown the rest). */
export declare const DEVTOOLS_EVENTS: readonly ["pending", "abort", "start", "over", "end"];
/** A monitor event the devtools timeline records: one of `DEVTOOLS_EVENTS`. */
export type DevtoolsEvent = (typeof DEVTOOLS_EVENTS)[number];
/** Timeline length: older lines drop off (a debugging aid, not a log store). */
export declare const TIMELINE_LIMIT = 60;
/**
 * What the devtools read from an instance: a read-only slice of `DomDnd` that
 * every `DomDnd<T>` satisfies whatever its payload type, so one overlay
 * inspects any instance without a cast.
 */
export interface InspectableDnd {
  readonly engine: {
    getState(): DragState<unknown>;
    subscribe(listener: () => void): () => void;
    monitor(monitor: DndMonitor<unknown>): () => void;
  };
  droppables(): readonly {
    readonly id: string;
    readonly el: Element;
  }[];
  draggables(): readonly {
    readonly id: string;
    readonly el: Element;
  }[];
}
/** Corners the panel can sit in. */
export declare const DEVTOOLS_CORNERS: readonly ["bottom-right", "bottom-left", "top-right", "top-left"];
/** A corner the devtools panel can sit in: one of `DEVTOOLS_CORNERS`. */
export type DevtoolsCorner = (typeof DEVTOOLS_CORNERS)[number];
/** Each target box of the overlay carries its target id here, for tests and the headless check. */
export declare const DEVTOOLS_TARGET_ATTR = "data-dnd-devtools-target";
/** One timeline line. */
export interface TimelineEntry {
  readonly seq: number;
  readonly event: DevtoolsEvent;
  readonly text: string;
}
/** A detector that remembers its last answer. */
export interface CollisionTrace {
  /** Pass this as the provider's (or `createDomDnd`'s) `collision`. */
  readonly detector: CollisionDetector;
  /** The hits of the last pass, best first; empty before the first drag and when over nothing. */
  hits(): readonly Collision[];
  /** Passes run since creation (one per move or remeasure while dragging). */
  passes(): number;
}
/** Wraps `detector` (default `pointerWithin`, the engine's) so the devtools can show every hit and its score. */
export declare function traceCollision(detector?: CollisionDetector): CollisionTrace;
/** The raw pointer delta and what the modifier pipeline made of it (D85). */
export interface ModifierTrace {
  readonly raw: Point;
  readonly applied: Point;
  /** True when a modifier changed the delta (a snap, an axis lock, a bound). */
  readonly modified: boolean;
}
/** The modifier trace for a live drag; null when idle or not yet moved. */
export declare function modifierTrace(state: DragState<unknown>): ModifierTrace | null;
/** `a, b → list after c (move)`: a MoveOp on one line. */
export declare function formatOp(op: MoveOp): string;
/** The timeline text of an event. `end` takes the end event; the others the drag state or the source. */
export declare function timelineText(event: DevtoolsEvent, payload: DragState<unknown> | DragSource<unknown> | DragEndEvent<unknown>): string;
/** Appends a line, keeping the newest `TIMELINE_LIMIT`. */
export declare function appendTimeline(lines: readonly TimelineEntry[], event: DevtoolsEvent, text: string): readonly TimelineEntry[];
//#endregion