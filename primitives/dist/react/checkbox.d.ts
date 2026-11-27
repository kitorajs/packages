import { PartProps } from "./componentProps.js";
import { FieldRootState } from "./field/context.js";
import { NoneChangeEventDetails, NoneChangeReason } from "./eventDetails.js";
import * as React from "react";
//#region src/react/checkbox.d.ts
export type CheckboxRootState = FieldRootState & {
  /** Whether the checkbox is checked. */
  checked: boolean;
  /** Whether the checkbox ignores user interaction. */
  disabled: boolean;
  /** Whether the checkbox can be changed by the user. */
  readOnly: boolean;
  /** Whether the checkbox must be checked before its form submits. */
  required: boolean;
  /** Whether the checkbox is in the mixed state. */
  indeterminate: boolean;
};
export interface CheckboxRootProps extends Omit<PartProps<"span", CheckboxRootState>, "onChange" | "defaultChecked" | "value"> {
  /** Whether the checkbox is checked (controlled). */
  checked?: boolean | undefined;
  /** Whether the checkbox is checked at first (uncontrolled). @default false */
  defaultChecked?: boolean | undefined;
  /** Called when the user checks or unchecks the box, with the new state and the change details (`details.cancel()` vetoes). */
  onCheckedChange?: ((checked: boolean, eventDetails: NoneChangeEventDetails) => void) | undefined;
  /** The mixed state: `aria-checked="mixed"` and `data-indeterminate`, in place of checked or unchecked. @default false */
  indeterminate?: boolean | undefined;
  /** This checkbox is the parent of the enclosing `CheckboxGroup` (which needs `allValues`): it ticks or clears every child. @default false */
  parent?: boolean | undefined;
  /** Whether the checkbox ignores user interaction. @default false */
  disabled?: boolean | undefined;
  /** Whether the user cannot change the checkbox; it stays focusable. @default false */
  readOnly?: boolean | undefined;
  /** Whether the checkbox must be checked before its form submits. @default false */
  required?: boolean | undefined;
  /** The form field name; a checkbox without one submits nothing. */
  name?: string | undefined;
  /** The form value submitted while checked. @default "on" */
  value?: string | undefined;
  /** A value submitted while unchecked (a hidden input is rendered for it). */
  uncheckedValue?: string | undefined;
  /** The id of the hidden input, which is what a `<label for>` targets. */
  id?: string | undefined;
  /** The id of the `<form>` the hidden input belongs to, when the checkbox sits outside it. */
  form?: string | undefined;
  /** A ref to the hidden input. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** Whether the rendered element is a native `<button>` (set it true when `render` gives one). @default false */
  nativeButton?: boolean | undefined;
}
export type CheckboxIndicatorState = CheckboxRootState;
export interface CheckboxIndicatorProps extends PartProps<"span", CheckboxIndicatorState> {
  /** Keep the indicator in the DOM while the box is unchecked (to animate it, say). @default false */
  keepMounted?: boolean | undefined;
}
/** Represents the checkbox itself. Renders a `<span>` and a hidden `<input>` beside it. */
export declare function CheckboxRoot(props: CheckboxRootProps): React.ReactElement;
export declare namespace CheckboxRoot {
  type State = CheckboxRootState;
  type Props = CheckboxRootProps;
  type ChangeEventReason = NoneChangeReason;
  type ChangeEventDetails = NoneChangeEventDetails;
}
/** Indicates whether the checkbox is ticked. Renders a `<span>` while checked or indeterminate. */
export declare function CheckboxIndicator(props: CheckboxIndicatorProps): React.ReactElement | null;
export declare namespace CheckboxIndicator {
  type State = CheckboxIndicatorState;
  type Props = CheckboxIndicatorProps;
}
//#endregion