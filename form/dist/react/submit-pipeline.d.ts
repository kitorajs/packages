import { SubmitContext } from "../core/store.js";
import { PhaseState, PipelinePhase, SubmitPipeline } from "../core/submit-pipeline.js";
import "../core/index.js";
//#region src/react/submit-pipeline.d.ts
/** What `useSubmitPipeline` returns: the submit handler, the live phase states and the pipeline. */
export interface UseSubmitPipelineResult<T> {
  /** The submit handler: `<Form onSubmit={p.onSubmit}>`. A retry (Form.Status `retry`) resumes from the failed phase. */
  onSubmit: (payload: T, ctx: SubmitContext) => Promise<Record<string, unknown>>;
  /** Per-phase status, re-rendered on every change (render it with `SubmitPhases`). */
  phases: readonly PhaseState[];
  /** The underlying pipeline (`reset()` to start a submission over). */
  pipeline: SubmitPipeline<T>;
}
/** A phased submit handler plus its live per-phase state. */
export declare function useSubmitPipeline<T>(phases: readonly PipelinePhase<T>[]): UseSubmitPipelineResult<T>;
//#endregion