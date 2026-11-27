import { StepFlags, StepState, StepperNavigation } from "../core/stepper.js";
import "../core/index.js";
//#region src/react/stepper.d.ts
/** What {@link useStepper} tracks: the step count, the active index (controlled or not), the navigation policy and the {@link StepFlags}. */
export interface UseStepperOptions extends StepFlags {
  /** How many steps there are. */
  readonly count: number;
  /** The active step index. Pass it to control the stepper. */
  readonly active?: number;
  /**
   * The active step index at first when `active` is not controlled.
   * @default 0
   */
  readonly defaultActive?: number;
  /** Called when the active step changes, with the new index. */
  readonly onActiveChange?: (index: number) => void;
  /**
   * Which steps a user can open: `linear` only once every earlier step is complete, `free` any step that is not disabled.
   * @default "linear"
   */
  readonly navigation?: StepperNavigation;
}
/** What {@link useStepper} returns: the active index, each step's state, and the calls that move between steps under the navigation policy. */
export interface StepperController {
  readonly count: number;
  readonly active: number;
  readonly states: readonly StepState[];
  readonly navigation: StepperNavigation;
  canSelect(index: number): boolean;
  /** Moves to `index` when the policy allows it; returns whether it moved. */
  select(index: number): boolean;
  next(): void;
  back(): void;
}
/** The stepper model for a wizard: the active step (controlled or not), each step's state and which steps can be selected. */
export declare function useStepper({ count, active: controlled, defaultActive, onActiveChange, navigation, completed, errors, disabled, finished }: UseStepperOptions): StepperController;
//#endregion