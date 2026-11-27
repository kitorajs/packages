import { MoveOp } from "./moves.js";
//#region src/core/optimistic.d.ts
/** How one proposed op ended. */
export type CommitOutcome = {
  readonly status: "committed";
} | {
  readonly status: "rolled-back";
  readonly error: unknown;
};
/** Options for `createOptimisticState`. */
export interface OptimisticOptions<S> {
  /** The state as last confirmed by the source of truth. */
  readonly committed: S;
  /** Pure: the state after one op (`applyMove`, `applyMoveAcross`, a tree helper). */
  readonly apply: (state: S, op: MoveOp) => S;
}
/** The two-layer store. Every read is a snapshot; `subscribe` fires after each change. */
export interface OptimisticState<S> {
  /** What to render: committed state with every in-flight op applied, in proposal order. */
  getView(): S;
  /** The confirmed state. */
  getCommitted(): S;
  /** Ops proposed and not yet settled. */
  getPending(): readonly MoveOp[];
  /**
   * Shows `op` at once and runs `commit`. Resolves `committed` when the commit
   * settles (sync return or a resolved promise), folding the op into the
   * committed state; resolves `rolled-back` with the error when it throws or
   * rejects, dropping the op from the view. Never rejects itself.
   */
  propose(op: MoveOp, commit: () => void | PromiseLike<void>): Promise<CommitOutcome>;
  /**
   * Replaces the committed state (a server push, a refetch). Pending ops stay
   * and are re-applied on top, so an in-flight drop does not flicker back.
   */
  setCommitted(state: S): void;
  /** Calls `listener` on every change to the shown state; returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
}
/** A preview-vs-committed store over any state shape; see `OptimisticState`. */
export declare function createOptimisticState<S>(options: OptimisticOptions<S>): OptimisticState<S>;
//#endregion