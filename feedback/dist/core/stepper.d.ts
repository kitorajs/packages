//#region src/core/stepper.d.ts
/** Every visual state a step can be in, as {@link stepStates} resolves it. */
export declare const STEP_STATES: readonly ["complete", "current", "upcoming", "error", "disabled"];
/** One of {@link STEP_STATES}. */
export type StepState = (typeof STEP_STATES)[number];
/** The directions a stepper lays its steps out in. */
export declare const STEPPER_ORIENTATIONS: readonly ["horizontal", "vertical"];
/** One of {@link STEPPER_ORIENTATIONS}. */
export type StepperOrientation = (typeof STEPPER_ORIENTATIONS)[number];
/**
 * `linear`: a step can be opened once every step before it is complete (and you
 * can always go back); `free`: any step that is not disabled.
 */
export declare const STEPPER_NAVIGATION: readonly ["linear", "free"];
/** One of {@link STEPPER_NAVIGATION}. */
export type StepperNavigation = (typeof STEPPER_NAVIGATION)[number];
/** What the host knows about the steps beyond the active index: which are complete, errored or disabled, and whether the flow is done. */
export interface StepFlags {
  /** Indexes marked complete; default: every index before the active one. */
  readonly completed?: ReadonlySet<number>;
  readonly errors?: ReadonlySet<number>;
  readonly disabled?: ReadonlySet<number>;
  /** The whole flow is done: every step not in error reads complete, the active one included. */
  readonly finished?: boolean;
}
/** The state of each of `count` steps. Precedence: error, finished, then current, disabled, complete, upcoming. */
export declare function stepStates(count: number, active: number, flags?: StepFlags): readonly StepState[];
/** Whether step `index` may be opened from `active` under `navigation`. */
export declare function canSelectStep(index: number, active: number, states: readonly StepState[], navigation: StepperNavigation): boolean;
//#endregion