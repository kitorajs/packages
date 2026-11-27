//#region src/core/history.d.ts
/** Undo and redo stacks around the current snapshot. */
export interface History<T> {
  /** Earlier snapshots, oldest first; undo pops the last. */
  readonly past: readonly T[];
  /** The current snapshot. */
  readonly present: T;
  /** Undone snapshots, next first; redo takes the first. */
  readonly future: readonly T[];
}
/** How many undo steps are kept unless the host asks for more. */
export declare const DEFAULT_HISTORY_LIMIT = 200;
/** Start a history at `present` with nothing to undo or redo. */
export declare const createHistory: <T>(present: T) => History<T>;
/** Record `next` as a new step; the redo branch is dropped. A no-op when nothing changed. */
export declare function pushHistory<T>(h: History<T>, next: T, limit?: number): History<T>;
/** Replace the present without recording a step (live drag frames). */
export declare const replacePresent: <T>(h: History<T>, next: T) => History<T>;
/** Step back one snapshot; unchanged when there is nothing to undo. */
export declare function undo<T>(h: History<T>): History<T>;
/** Step forward one undone snapshot; unchanged when there is nothing to redo. */
export declare function redo<T>(h: History<T>): History<T>;
/** Whether there is a step to undo. */
export declare const canUndo: (h: History<unknown>) => boolean;
/** Whether there is a step to redo. */
export declare const canRedo: (h: History<unknown>) => boolean;
//#endregion