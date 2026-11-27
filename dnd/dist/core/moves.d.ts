import { DropOperation, DropPosition, SortStrategy } from "./vocabulary.js";
//#region src/core/moves.d.ts
/** One drop. `TId` narrows ids for apps with branded id types. */
export interface MoveOp<TId extends string = string> {
  /** The dragged items: one, or a multi-select batch in list order (D96). */
  readonly ids: readonly TId[];
  /** Where the (first) dragged item was at drag start; for undo stacks and announcements, never needed to apply the op. */
  readonly from: {
    readonly container: string;
    readonly index: number;
  };
  /**
   * The destination. `target` null = the container itself: the items go to its
   * end (an empty column, a drop on the column background). With a target,
   * `position` says before / after / inside it.
   */
  readonly to: {
    readonly container: string;
    readonly target: TId | null;
    readonly position: DropPosition;
  };
  readonly operation: DropOperation;
  /** `swap` exchanges the dragged item and the target (D36); absent = `shift`. */
  readonly strategy?: SortStrategy;
}
/** Options for the apply helpers. */
export interface ApplyMoveOptions<T> {
  /**
   * Makes the new item for a `copy` or `link` drop (a clone with a fresh id, a
   * shortcut). Required for those operations: inserting the same item twice
   * would duplicate its id, so the helpers throw without it.
   */
  readonly duplicate?: (item: T, operation: Exclude<DropOperation, "move">) => T;
}
/** Thrown by the apply helpers for an op they cannot apply honestly (setup errors, not runtime data). */
export declare class MoveOpError extends Error {
  readonly name = "MoveOpError";
}
/** True when the op drops items onto one of themselves: applying it changes nothing. */
export declare function isSelfDrop(op: MoveOp): boolean;
/** `items` with the element at `from` moved to `to` (indices clamped); the classic `arrayMove`. */
export declare function arrayMove<T>(items: readonly T[], from: number, to: number): T[];
/** `items` with the elements at `a` and `b` exchanged; out-of-range indices return a copy unchanged. */
export declare function arraySwap<T>(items: readonly T[], a: number, b: number): T[];
/**
 * The flat list after `op`, when source and destination are the same list.
 * Pure; returns a new array. A self-drop or an op naming no item of the list
 * returns a copy unchanged. Swap ops exchange the dragged item and the target.
 */
export declare function applyMove<T>(items: readonly T[], op: MoveOp, idOf: (item: T) => string, options?: ApplyMoveOptions<T>): T[];
/** Containers by id, each an ordered list: a kanban board, a set of lists. */
export type Layout<T> = Readonly<Record<string, readonly T[]>>;
/**
 * The layout after `op`, across containers (kanban, D38). Containers the op
 * does not touch keep their array identity, so a memoised column does not
 * re-render. Same-container ops delegate to `applyMove`.
 */
export declare function applyMoveAcross<T>(layout: Layout<T>, op: MoveOp, idOf: (item: T) => string, options?: ApplyMoveOptions<T>): Record<string, readonly T[]>;
//#endregion