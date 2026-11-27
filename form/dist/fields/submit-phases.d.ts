import { PhaseState } from "../core/submit-pipeline.js";
import "../core/index.js";
//#region src/fields/submit-phases.d.ts
export interface SubmitPhasesProps {
  /** The phases to list, as the submit pipeline reports them. */
  phases: readonly PhaseState[];
  /**
   * Whether to hide the list until a phase has run (nothing to show before the first submit).
   * @default true
   */
  hideIdle?: boolean;
  /** Classes merged onto the list. */
  className?: string;
}
/** Per-phase status list of a phased submit (status mark · label · items · error). */
export declare function SubmitPhases({ phases, hideIdle, className }: SubmitPhasesProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion