import { PartProps } from "../componentProps.js";
import { FieldRootState } from "./context.js";
import { ChangeEventDetails } from "../eventDetails.js";
import * as React from "react";
//#region src/react/field/control.d.ts
/** The state a control exposes to `className`, `style` and `render`: the field's state (`disabled` is the control's own). */
export type FieldControlState = FieldRootState;
/** Why `onValueChange` was called. */
export type FieldControlChangeReason = "none";
export interface FieldControlProps extends Omit<PartProps<"input", FieldControlState>, "value" | "onChange" | "defaultValue"> {
  /** The controlled value; pair with `onValueChange` (or `onChange`). */
  value?: React.ComponentPropsWithRef<"input">["value"] | undefined;
  /** The starting value when uncontrolled. */
  defaultValue?: React.ComponentPropsWithRef<"input">["defaultValue"] | undefined;
  /** Called with the new text and the change details whenever the user edits. */
  onValueChange?: ((value: string, details: ChangeEventDetails<FieldControlChangeReason>) => void) | undefined;
  /** The native `change` handler, called on every edit before `onValueChange`. */
  onChange?: React.ComponentPropsWithRef<"input">["onChange"] | undefined;
}
/** The form control to label and validate. Renders an `<input>`. */
export declare function FieldControl(componentProps: FieldControlProps): React.ReactElement;
export declare namespace FieldControl {
  var displayName: string;
}
export declare namespace FieldControl {
  type State = FieldControlState;
  type Props = FieldControlProps;
  type ChangeEventReason = FieldControlChangeReason;
}
//#endregion