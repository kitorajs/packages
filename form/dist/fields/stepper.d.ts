import { BaseFieldProps } from "./fields.js";
//#region src/fields/stepper.d.ts
/** Hold-to-repeat timing: wait before the first repeat, then the interval between repeats (ms). */
export declare const STEPPER_REPEAT_DELAY_MS = 400;
/** Hold-to-repeat interval between repeats, in ms. */
export declare const STEPPER_REPEAT_INTERVAL_MS = 80;
/** PageUp / PageDown move this many steps. */
export declare const STEPPER_PAGE_STEPS = 10;
export interface NumberStepperFieldProps extends BaseFieldProps {
  /** Lowest value; also a `min` rule. */
  min?: number;
  /** Highest value; also a `max` rule. */
  max?: number;
  /**
   * Amount one press of minus or plus moves the value.
   * @default 1
   */
  step?: number;
}
/** A number field with minus and plus buttons (hold to repeat) and arrow / Page keys, clamped to `min` and `max`. */
export declare function NumberStepperField({ name, min, max, step, ...rest }: NumberStepperFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion