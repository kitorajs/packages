import { SubmitError } from "./submit-error.js";
import { SubmitContext } from "./store.js";
//#region src/core/submit-pipeline.d.ts
/** Where a phase stands. Canonical list for UIs that iterate it. */
export declare const PHASE_STATUSES: readonly ["pending", "running", "done", "failed", "skipped", "paused"];
/** Where a phase stands (see {@link PHASE_STATUSES}). */
export type PhaseStatus = (typeof PHASE_STATUSES)[number];
/** Machine code of a pipeline-produced SubmitError (a wrapped throw, or `each` items that failed). */
export declare const PIPELINE_ERROR_CODES: {
  readonly phaseFailed: "phase_failed";
};
/** One item `ctx.each` runs: a stable `key` (a row id, a channel) makes per-item retry possible. */
export interface PhaseItem {
  key: string;
  /** Shown in the phase's error message ("Meta failed"). Default `key`. */
  label?: string;
  /** A form path the item's failure is reported on (a row's field), so it lands next to the row. */
  field?: string;
}
/** What a phase's `run` receives besides the payload. */
export interface PhaseContext {
  /** The submit's abort signal (pass it to `fetch`). */
  signal: AbortSignal;
  /** Results of the phases that ran before this one (by phase id), from this attempt or a previous one. */
  results: Readonly<Record<string, unknown>>;
  /**
   * Run `work` once per item, skipping items that already succeeded in an
   * earlier attempt of this phase; every item runs even when one fails. Any
   * failure fails the phase with one retryable SubmitError: the items' messages
   * on their `field`s, a form-level message naming them. Resolves with each
   * item's result by key (earlier attempts' results included).
   */
  each(items: readonly PhaseItem[], work: (item: PhaseItem) => Promise<unknown> | unknown): Promise<Record<string, unknown>>;
}
/** One phase of a submit pipeline. `T` is the submitted payload. */
export interface PipelinePhase<T> {
  id: string;
  label: string;
  /** The phase's work; its resolved value is kept as `results[id]` and reused when a retry skips the phase. */
  run(payload: T, ctx: PhaseContext): Promise<unknown> | unknown;
  /**
   * What this phase sends, for idempotence across attempts: a done phase is
   * skipped only while `inputs(payload)` is deep-equal to the value it ran with.
   * Omit it to skip a done phase whatever the payload (the record it created stands).
   */
  inputs?: (payload: T) => unknown;
  /**
   * Gap J — run this phase only when it holds (given the payload and the results so
   * far); otherwise it is `skipped`. Re-checked on every attempt.
   */
  when?: (payload: T, results: Readonly<Record<string, unknown>>) => boolean;
  /**
   * Gap J — pause the submission before this phase (a user step comes first); the
   * NEXT submit runs it. `true`, or a predicate over the payload and the results so far.
   */
  gate?: boolean | ((payload: T, results: Readonly<Record<string, unknown>>) => boolean);
}
/** A phase as a UI renders it. */
export interface PhaseState {
  /** The phase's id. */
  id: string;
  /** The phase's label, as shown to the person. */
  label: string;
  /** Where the phase stands. */
  status: PhaseStatus;
  /** The failure of the last attempt (`failed` only). */
  error?: SubmitError;
  /** `ctx.each` progress of the last attempt: items finished / total (0 / 0 for a plain phase). */
  done: number;
  /** Items `ctx.each` has to process in the last attempt (0 for a plain phase). */
  total: number;
  /** How many times the phase ran (a skipped phase does not count). */
  attempts: number;
}
/** The running pipeline: a submit handler plus the observable per-phase state. */
export interface SubmitPipeline<T> {
  /** Pass to `<Form onSubmit>` / `store.submit`; resolves with every phase's result by id. */
  handler: (payload: T, ctx: SubmitContext) => Promise<Record<string, unknown>>;
  phases(): readonly PhaseState[];
  /** Called on every phase change; returns the unsubscribe. */
  subscribe(listener: () => void): () => void;
  /** Forget every result and status (a new submission from scratch). */
  reset(): void;
  /** Gap J — the id of the `gate` phase the submission waits at, or `null` (not paused). */
  pausedAt(): string | null;
}
/**
 * A submit handler that runs `phases` in order and resumes a failed submission
 * from the phase (and, inside `ctx.each`, the item) that failed.
 */
export declare function createSubmitPipeline<T>(phases: readonly PipelinePhase<T>[]): SubmitPipeline<T>;
//#endregion