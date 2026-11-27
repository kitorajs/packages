import { DragSeam } from "../react/reorder.js";
import "../react/index.js";
import { MoveOp } from "@kitora/dnd";
//#region src/fields/dnd-drag.d.ts
/**
 * The index the dragged row ends at once `op` is applied to `ids` (the rows in order); -1 when the
 * op names no row of the list. Exported for tests; pure.
 */
export declare function targetIndex(ids: readonly string[], op: MoveOp): number;
/** A {@link DragSeam} on the DnD kit: pass as `<FieldArray reorder drag={dndKitDrag()}>` (the catalog default). */
export declare function dndKitDrag(): DragSeam;
//#endregion