import { AvailabilityDay, TimeSpan } from "../core/catalog/availability.js";
import "../core/index.js";
import { BaseFieldProps } from "./fields.js";
//#region src/fields/availability.d.ts
/** The range a day gets when it is switched on. */
export declare const DEFAULT_SPAN: TimeSpan;
/** Length of a range added after an existing one (minutes). */
export declare const ADDED_SPAN_MINUTES = 60;
export interface WeeklyAvailabilityFieldProps extends Omit<BaseFieldProps, "pattern" | "prefix" | "suffix" | "counter" | "inputMode" | "minLength" | "maxLength" | "autoComplete" | "placeholder"> {
  /**
   * Granularity of the time inputs in minutes (the native `step`).
   * @default 15
   */
  stepMinutes?: number;
  /** Day names to show (localization); defaults to English. */
  dayLabels?: Partial<Record<AvailabilityDay, string>>;
}
/** Seven days × time ranges bound to a `WeeklyAvailability` path; always validated by the `availability` rule (see the file header). */
export declare function WeeklyAvailabilityField({ name, stepMinutes, dayLabels, ...rest }: WeeklyAvailabilityFieldProps): import("react/jsx-runtime").JSX.Element;
//#endregion