import { MoveOp } from "../core/moves.js";
import { CommitOutcome } from "../core/optimistic.js";
//#region src/react/optimistic.d.ts
/** `useOptimisticMoves` options. */
export interface OptimisticMovesOptions<S> {
  /** The confirmed state (server data, a store); a new reference replaces what this hook confirmed itself. */
  readonly committed: S;
  /** Pure: the state after one op (`applyMove`, `applyMoveAcross`, `applyTreeMove`). */
  readonly apply: (state: S, op: MoveOp) => S;
  /** Persists one op. A returned promise keeps it pending; a throw or rejection rolls it back. */
  readonly commit: (op: MoveOp) => void | PromiseLike<void>;
  /** Each op's outcome, after the view has settled (show an error toast on `rolled-back`). */
  readonly onSettle?: (op: MoveOp, outcome: CommitOutcome) => void;
}
/** `useOptimisticMoves`' result: the state to render and the `onMove` to hand the provider or preset. */
export interface OptimisticMoves<S> {
  /** Confirmed state plus every in-flight op: render this. */
  readonly view: S;
  /** Ops whose commit has not settled (a "saving…" hint, a disabled control). */
  readonly pending: readonly MoveOp[];
  /** Applies `op` to the view at once and runs `commit`; never throws. */
  readonly onMove: (op: MoveOp) => void;
}
/** The optimistic layer between a drag's MoveOps and an async commit; see the file header. */
export declare function useOptimisticMoves<S>(options: OptimisticMovesOptions<S>): OptimisticMoves<S>;
//#endregion