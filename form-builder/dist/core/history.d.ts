//#region src/core/history.d.ts
/** Most undo steps kept; older ones drop off the bottom. */
export declare const HISTORY_LIMIT = 200;
/** Undo / redo state over snapshots of `T`: the steps behind, the present, and the steps undone. */
export interface History<T> {
  /** Earlier snapshots, oldest first; at most `HISTORY_LIMIT`. */
  readonly past: readonly T[];
  /** The current snapshot. */
  readonly present: T;
  /** Undone snapshots, next redo first; cleared by a new commit. */
  readonly future: readonly T[];
  /** The key of the last commit, for merging; null after undo / redo / an unkeyed commit. */
  readonly mergeKey: string | null;
}
/** A history with `present` and no steps to undo or redo. */
export declare function createHistory<T>(present: T): History<T>;
/** Record `next` as the new present. The same value (no change) is ignored. */
export declare function commit<T>(h: History<T>, next: T, mergeKey?: string): History<T>;
/** Step back one snapshot; the same history when there is nothing to undo. */
export declare function undo<T>(h: History<T>): History<T>;
/** Step forward one undone snapshot; the same history when there is nothing to redo. */
export declare function redo<T>(h: History<T>): History<T>;
/** Replace everything (an import, a template): undoable back to what was there. */
export declare function reset<T>(h: History<T>, next: T): History<T>;
//#endregion