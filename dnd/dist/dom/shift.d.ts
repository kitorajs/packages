import { Axis } from "../core/vocabulary.js";
import { Point, Rect } from "../core/geometry.js";
import { MoveOp } from "../core/moves.js";
//#region src/dom/shift.d.ts
/** An item of the list being sorted, in index order. */
export interface ShiftItem {
  readonly id: string;
  readonly rect: Rect;
}
/**
 * The index the source would land at in its own list for `op` (the same rule
 * as `applyMove`: positions count without the source), or null when `op`
 * leaves this list, names a target that is not in it, or is a combine (`inside`).
 */
export declare function projectedIndex(items: readonly ShiftItem[], sourceId: string, op: MoveOp | null): number | null;
/**
 * Offsets per item id for the source at `from` landing at `to`; ids without
 * an entry stay put. The source's own entry is where its box moves to (the
 * placeholder's spot in `clone` feedback).
 */
export declare function shiftOffsets(items: readonly ShiftItem[], from: number, to: number, axis: Axis): Map<string, Point>;
/**
 * True when the items wrap onto more than one row AND more than one column (a
 * CSS grid or a wrapping flex row, D35). A vertical list shares its lefts, a
 * horizontal one its tops; only a grid has both kinds of break, and there the
 * per-axis model is wrong, so the slot model (`slotOffsets`) takes over.
 */
export declare function isWrapping(items: readonly ShiftItem[]): boolean;
/**
 * Where a foreign item dropped by `op` lands in `items` (a list it did not
 * start in): the slot before or after its target, or null when the op names
 * no item of this list (a drop on the column itself goes to its end, which
 * moves nobody) or combines (`inside`).
 */
export declare function insertionSlot(items: readonly ShiftItem[], op: MoveOp | null): number | null;
/** The space between consecutive items along `axis`; 0 for a list of one. */
export declare function itemGap(items: readonly ShiftItem[], axis: Axis): number;
/**
 * A line list the source LEFT (kanban, D38): the items after `from` close the
 * hole by the source's pitch. The source itself gets no entry (the presenter
 * hides its placeholder instead).
 */
export declare function removeOffsets(items: readonly ShiftItem[], from: number, axis: Axis): Map<string, Point>;
/**
 * A line list a foreign item is ENTERING at `slot` (kanban, D38; palette copy,
 * D39): the items from `slot` on make room by the incoming item's `size` plus
 * the list's own gap, so variable sizes still line up (D37).
 */
export declare function insertOffsets(items: readonly ShiftItem[], slot: number, size: number, axis: Axis): Map<string, Point>;
/**
 * The slot model (wrapping grids, D35): `next` is the order the slots will
 * hold, as ids; every item of `items` that lands in another slot moves to that
 * slot's box. It covers a reorder (`next` a permutation), the source leaving
 * (`next` without it) and a foreign item entering (`next` with an id that is
 * not in `items`, which gets no entry). Uniform cells are assumed, as in any
 * grid that wraps.
 */
export declare function slotOffsets(items: readonly ShiftItem[], next: readonly string[]): Map<string, Point>;
/**
 * Swap mode (D36): the target takes the source's box and the source's
 * placeholder takes the target's; nothing else moves. Works across lists
 * because both boxes are viewport rects.
 */
export declare function swapOffsets(source: ShiftItem, target: ShiftItem): Map<string, Point>;
//#endregion