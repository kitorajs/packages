import { NumberFormatOptions, NumberFormatter } from "../../core/number.js";
import { PartProps } from "../componentProps.js";
import { NumberFieldChangeEventDetails, NumberFieldChangeReason, NumberFieldCommitEventDetails, NumberFieldCommitReason, NumberFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/number-field/root.d.ts
export interface NumberFieldRootProps extends Omit<PartProps<"div", NumberFieldRootState>, "onChange" | "value" | "defaultValue"> {
  /** The id of the input element. */
  id?: string | undefined;
  /** The minimum value. */
  min?: number | undefined;
  /** The maximum value. */
  max?: number | undefined;
  /** Direct text entry may be outside `min` and `max` without clamping, so native range validation can report it. Steps still clamp. @default false */
  allowOutOfRange?: boolean | undefined;
  /** The step while Alt is held; the value snaps to multiples of it. @default 0.1 */
  smallStep?: number | undefined;
  /** The amount the buttons and arrow keys step, or a pixel of scrubbing is worth. `"any"` turns native step validation off. @default 1 */
  step?: number | "any" | undefined;
  /** The step while Shift is held, and for PageUp and PageDown. @default 10 */
  largeStep?: number | undefined;
  /** Whether the user must enter a value before submitting a form. @default false */
  required?: boolean | undefined;
  /** Whether the field ignores user interaction. */
  disabled?: boolean | undefined;
  /** Whether the user cannot change the value; it stays focusable. */
  readOnly?: boolean | undefined;
  /** Identifies the field when a form is submitted. */
  name?: string | undefined;
  /** Identifies the form that owns the hidden input, for a field rendered outside it. */
  form?: string | undefined;
  /** The raw numeric value of the field. */
  value?: number | null | undefined;
  /** The uncontrolled starting value. */
  defaultValue?: number | null | undefined;
  /** Step with the mouse wheel while the input is focused and hovered. @default false */
  allowWheelScrub?: boolean | undefined;
  /** Snap to the nearest step when stepping. @default false */
  snapOnStep?: boolean | undefined;
  /** Options to format the value (`Intl.NumberFormat`). */
  format?: NumberFormatOptions | undefined;
  /** The locale of the input. Defaults to the runtime's. */
  locale?: Intl.LocalesArgument | undefined;
  /** Called when the value changes; `details.reason` says why (`input-change`, `input-clear`, `input-blur`, `input-paste`, `keyboard`, `increment-press`, `decrement-press`, `wheel`, `scrub`). */
  onValueChange?: ((value: number | null, details: NumberFieldChangeEventDetails) => void) | undefined;
  /** Called when an interaction ends: the input blurs after typing, the pointer is released after a press or scrub, a key steps. */
  onValueCommitted?: ((value: number | null, details: NumberFieldCommitEventDetails) => void) | undefined;
  /** A ref to the hidden input. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** The text <-> number adapter (Kitora): a domain format such as "1h 30m". Default Intl. */
  formatter?: NumberFormatter | undefined;
  /** Commit while typing (Base UI). `false` commits on blur, Enter or a step only (Kitora). @default true */
  commitOnInput?: boolean | undefined;
  /** Whether blur holds the value inside `min` and `max` (Kitora). @default !allowOutOfRange */
  clampOnBlur?: boolean | undefined;
  /** What `snapOnStep` snaps a step to: `"amount"` the multiples of the step taken (Base UI), `"step"` the step's own grid even for a large step (Kitora). @default "amount" */
  snapGrid?: "amount" | "step" | undefined;
  /** Where a step from an empty field starts: `"zero"` at `max(0, min)` (Base UI), `"bound"` at `min` going up and `max` going down (Kitora). @default "zero" */
  emptyStart?: "zero" | "bound" | undefined;
}
/**
 * Groups all parts of the number field and manages its state. Renders a `<div>`, and a hidden `<input type="number">`
 * beside it when the field has a `name` (it submits the number with a form and never blocks the submit) or sits in a `Field.Root` (it then carries
 * the native validity too: `required`, `min`, `max`, `step`).
 */
export declare function NumberFieldRoot(componentProps: NumberFieldRootProps): React.ReactElement;
export declare namespace NumberFieldRoot {
  var displayName: string;
}
export declare namespace NumberFieldRoot {
  type State = NumberFieldRootState;
  type Props = NumberFieldRootProps;
  type ChangeEventReason = NumberFieldChangeReason;
  type ChangeEventDetails = NumberFieldChangeEventDetails;
  type CommitEventReason = NumberFieldCommitReason;
  type CommitEventDetails = NumberFieldCommitEventDetails;
}
//#endregion