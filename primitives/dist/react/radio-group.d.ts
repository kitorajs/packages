import { PartProps } from "./componentProps.js";
import { FieldRootState } from "./field/context.js";
import { NoneChangeEventDetails, NoneChangeReason } from "./eventDetails.js";
import * as React from "react";
//#region src/react/radio-group.d.ts
export type RadioGroupState = FieldRootState & {
  /** Whether the group ignores user interaction. */
  disabled: boolean;
  /** Whether the group can be changed by the user. */
  readOnly: boolean;
  /** Whether a choice is needed before the form submits. */
  required: boolean;
};
export interface RadioGroupProps<Value = any> extends Omit<PartProps<"div", RadioGroupState>, "value" | "defaultValue" | "onChange" | "id"> {
  /** The checked radio's value (controlled). */
  value?: Value | undefined;
  /** The checked radio's value at first (uncontrolled). */
  defaultValue?: Value | undefined;
  /** Called when the user checks a radio, with its value and the change details (`details.cancel()` vetoes). */
  onValueChange?: ((value: Value, eventDetails: NoneChangeEventDetails) => void) | undefined;
  /** Whether every radio in the group ignores user interaction. */
  disabled?: boolean | undefined;
  /** Whether the user cannot change the checked radio; the radios stay focusable. @default false */
  readOnly?: boolean | undefined;
  /** Whether a choice is needed before the form submits. @default false */
  required?: boolean | undefined;
  /** The form field name the radios submit under. */
  name?: string | undefined;
  /** A ref to the hidden input of the checked radio (the first enabled one while none is): the field's native constraint. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** The `form` the radios belong to. */
  form?: string | undefined;
  /** The group element's id, which an enclosing Field registers as its control. */
  id?: string | undefined;
  /** Home and End move to the first and last enabled radio and check it (an extension; APG leaves them out of a radio group). @default false */
  enableHomeAndEndKeys?: boolean | undefined;
}
/** Provides a shared state to a series of radio buttons. Renders a `<div role="radiogroup">`. */
export declare function RadioGroup<Value = any>(props: RadioGroup.Props<Value>): React.ReactElement;
export declare namespace RadioGroup {
  type State = RadioGroupState;
  type Props<Value = any> = RadioGroupProps<Value>;
  type ChangeEventReason = NoneChangeReason;
  type ChangeEventDetails = NoneChangeEventDetails;
}
//#endregion