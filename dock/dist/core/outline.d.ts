import { DockLayout, GroupNode, NodeId } from "./types.js";
//#region src/core/outline.d.ts
/** Every group at or below node `id`, in tree order. */
export declare function groupsUnder(layout: Pick<DockLayout, "nodes">, id: NodeId): GroupNode[];
/** Every group reachable from the main root, in tree order (left to right, top to bottom). Floats are not included. */
export declare function groupsInOrder(layout: DockLayout): GroupNode[];
/** The main area's groups, then each float's (DK55), in float order: what group numbers (Mod+1…9) count. */
export declare function allGroups(layout: DockLayout): GroupNode[];
/** The layout as one line of text; `(empty)` for an empty dock. */
export declare function layoutOutline(layout: DockLayout): string;
//#endregion