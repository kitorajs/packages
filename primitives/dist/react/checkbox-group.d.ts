import { PartProps } from "./componentProps.js";
import { FieldRootState } from "./field/context.js";
import { NoneChangeEventDetails } from "./eventDetails.js";
import * as React from "react";
//#region src/react/checkbox-group.d.ts
export type CheckboxGroupState = FieldRootState;
/** Why a checkbox group's value changed; always `none`. */
export type CheckboxGroupChangeEventReason = "none";
/** What `onValueChange` hears: the event and `cancel()`. */
export type CheckboxGroupChangeEventDetails = NoneChangeEventDetails;
export interface CheckboxGroupProps extends Omit<PartProps<"div", CheckboxGroupState>, "defaultValue"> {
  /** The `value`s of the ticked checkboxes (controlled); pair with `onValueChange`. */
  value?: string[] | undefined;
  /** The `value`s of the checkboxes that start ticked (uncontrolled). */
  defaultValue?: string[] | undefined;
  /** Called when a checkbox in the group is ticked or cleared, with the new value and the change details (`details.cancel()` vetoes). */
  onValueChange?: ((value: string[], eventDetails: CheckboxGroupChangeEventDetails) => void) | undefined;
  /** The `value`s of every checkbox in the group: needed for a parent checkbox. */
  allValues?: string[] | undefined;
  /** Whether every checkbox in the group ignores user interaction. @default false */
  disabled?: boolean | undefined;
}
/** Provides a shared state to a series of checkboxes. Renders a `<div role="group">`. */
export declare function CheckboxGroup(props: CheckboxGroupProps): React.ReactElement;
export declare namespace CheckboxGroup {
  var displayName: string;
}
export declare namespace CheckboxGroup {
  type State = CheckboxGroupState;
  type Props = CheckboxGroupProps;
  type ChangeEventReason = CheckboxGroupChangeEventReason;
  type ChangeEventDetails = CheckboxGroupChangeEventDetails;
}
//#endregion