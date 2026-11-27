import { DropZone, Side } from "../core/vocabulary.js";
import { DockAction, DockLayout, DropTarget, GroupNode, NodeId, PanelState } from "../core/types.js";
import { ZoneGeometry, ZonePoint, ZoneRect } from "../core/hit-test.js";
//#region src/react/drop.d.ts
/** The dnd `type` of a dragged tab or border view. */
export declare const PANEL_DRAG_TYPE = "dock-panel";
/** The dnd `type` of a dragged group (by its strip, DK17). */
export declare const GROUP_DRAG_TYPE = "dock-group";
/** Every dock drag type: what the dock's targets accept. */
export declare const DOCK_DRAG_TYPES: readonly string[];
/** Draggable id of a group's strip. */
export declare const groupDragId: (group: NodeId) => string;
/** Drop target id of a group's body. */
export declare const bodyTargetId: (group: NodeId) => string;
/** Drop target id of a strip's empty area (a drop there appends to the group). */
export declare const stripTargetId: (group: NodeId) => string;
/** The sortable container of a border's bar. */
export declare const borderContainerId: (side: Side) => string;
/** Drop target id of a border's bar end and open view. */
export declare const borderTargetId: (side: Side) => string;
/** What is being dragged. */
export type DockDragSource = {
  readonly kind: "panel";
  readonly panel: PanelState;
} | {
  readonly kind: "group";
  readonly group: GroupNode;
} | {
  readonly kind: "float";
  readonly float: string;
  readonly groups: readonly GroupNode[];
};
/** A drop the overlay offers: its zone, where it lands, the action it dispatches, and the rect to shade. */
export interface DockDrop {
  readonly zone: DropZone;
  readonly target: DropTarget;
  readonly action: DockAction;
  /** Viewport px: the resulting area, or a thin insertion marker for a strip or a bar (DK33, DK34). */
  readonly preview: ZoneRect;
}
/**
 * Drop acceptance (DK39): false refuses `source` at `target`. The dock always
 * applies its own rules on top (locked groups, a refused split).
 */
export type DockAcceptRule = (source: DockDragSource, target: DropTarget, layout: DockLayout) => boolean;
/** The default rule (DK91): documents stay out of borders; a group goes to a border only when it holds no document. */
export declare const defaultAccept: DockAcceptRule;
/** The dragged thing for a dnd source id, or null when it is not this dock's. */
export declare function dragSourceOf(layout: DockLayout, id: string): DockDragSource | null;
/** Where a rect lookup points: a group's body or strip end, a border's drop area, a tab or view by panel id, or the main area. */
export type RectKey = {
  readonly kind: "body" | "strip";
  readonly group: NodeId;
} | {
  readonly kind: "border";
  readonly side: Side;
} | {
  readonly kind: "item";
  readonly panel: string;
} | {
  readonly kind: "main";
};
/** What `resolveDrop` needs to turn a pointer over a dnd target into a dock drop. */
export interface ResolveInput {
  readonly layout: DockLayout;
  /** The dragged tab, view or group; null for a drag from outside the dock (DK38), which would add a panel. */
  readonly source: DockDragSource | null;
  /** The dnd target the pointer is over, or null. */
  readonly over: string | null;
  /** The dnd position on an item target (before / after); null elsewhere. */
  readonly position: "before" | "after" | "inside" | null;
  readonly pointer: ZonePoint;
  readonly geometry: ZoneGeometry;
  readonly accept: DockAcceptRule;
  readonly rectOf: (key: RectKey) => ZoneRect | null;
  /** The dock is laid out right to left (DK108): visual left / right edges map to the logical sides. */
  readonly rtl?: boolean;
}
/** The action that drops `source` at `target`: an add for an outside drag, a move for a tab or group, a dock for a float. */
export declare function dropAction(source: DockDragSource | null, target: DropTarget): DockAction;
/**
 * DK41: a tab or group dropped outside the dock (`dock`, the dock's rect) opens
 * in a new floating window under the pointer, kept inside the dock's area;
 * null for a float or an outside drag, when the pointer is inside the dock, or
 * when the move would change nothing.
 */
export declare function floatDropAt(layout: DockLayout, source: DockDragSource | null, pointer: ZonePoint, dock: ZoneRect, accept: DockAcceptRule): DockDrop | null;
/** The drop at the pointer, or null when there is none or it would change nothing. */
export declare function resolveDrop(input: ResolveInput): DockDrop | null;
//#endregion