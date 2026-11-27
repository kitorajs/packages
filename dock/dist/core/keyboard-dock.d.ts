import { GroupZone, KeyboardDockKey, Side } from "./vocabulary.js";
import { DropTarget, NodeId } from "./types.js";
import { ZoneRect } from "./hit-test.js";
//#region src/core/keyboard-dock.d.ts
/** A group and where it is on screen. */
export interface GroupRect {
  readonly id: NodeId;
  readonly rect: ZoneRect;
}
/** Where a keyboard drop would land: a group's zone, or an outer edge of the main area (remembering the group it came from). */
export type DockCursor = {
  readonly kind: "group";
  readonly group: NodeId;
  readonly zone: GroupZone;
} | {
  readonly kind: "root";
  readonly side: Side;
  readonly from: NodeId;
};
/** Left and right swapped (RTL); top and bottom unchanged. */
export declare const mirrorSide: (side: Side) => Side;
/** The cursor after one key (DK104). `groups` lists every group the drop may target, in reading order. */
export declare function keyboardDockStep(cursor: DockCursor, key: KeyboardDockKey, groups: readonly GroupRect[]): DockCursor;
/** The drop target a cursor stands for; `rtl` mirrors the visual left / right into logical sides (DK108). */
export declare function keyboardDockTarget(cursor: DockCursor, rtl?: boolean): DropTarget;
//#endregion