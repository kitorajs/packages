import { PartProps } from "./componentProps.js";
import { FieldRootState } from "./field/context.js";
import { NoneChangeEventDetails, NoneChangeReason } from "./eventDetails.js";
import * as React from "react";
//#region src/react/switch.d.ts
export type SwitchRootState = FieldRootState & {
  /** Whether the switch is on. */
  checked: boolean;
  /** Whether the switch ignores user interaction. */
  disabled: boolean;
  /** Whether the switch can be changed by the user. */
  readOnly: boolean;
  /** Whether the switch must be on before its form submits. */
  required: boolean;
};
export interface SwitchRootProps extends Omit<PartProps<"span", SwitchRootState>, "onChange" | "defaultChecked" | "value"> {
  /** Whether the switch is on (controlled). */
  checked?: boolean | undefined;
  /** Whether the switch is on at first (uncontrolled). @default false */
  defaultChecked?: boolean | undefined;
  /** Called when the user turns the switch on or off, with the new state and the change details (`details.cancel()` vetoes). */
  onCheckedChange?: ((checked: boolean, eventDetails: NoneChangeEventDetails) => void) | undefined;
  /** Whether the switch ignores user interaction. @default false */
  disabled?: boolean | undefined;
  /** Whether the user cannot change the switch; it stays focusable. @default false */
  readOnly?: boolean | undefined;
  /** Whether the switch must be on before its form submits. @default false */
  required?: boolean | undefined;
  /** The form field name; a switch without one submits nothing. */
  name?: string | undefined;
  /** The form value submitted while on. @default "on" */
  value?: string | undefined;
  /** A value submitted while off (a hidden input is rendered for it); without it nothing is submitted while off. */
  uncheckedValue?: string | undefined;
  /** The id of the hidden input, which is what a `<label for>` targets. */
  id?: string | undefined;
  /** The `form` the input belongs to. */
  form?: string | undefined;
  /** A ref to the hidden input. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** Whether the rendered element is a native `<button>` (set it true when `render` gives one). @default false */
  nativeButton?: boolean | undefined;
}
export type SwitchThumbState = SwitchRootState;
export interface SwitchThumbProps extends PartProps<"span", SwitchThumbState> {}
/** Represents the switch itself. Renders a `<span>` and a hidden `<input>` beside it. */
export declare function SwitchRoot(props: SwitchRootProps): React.ReactElement;
export declare namespace SwitchRoot {
  type State = SwitchRootState;
  type Props = SwitchRootProps;
  type ChangeEventReason = NoneChangeReason;
  type ChangeEventDetails = NoneChangeEventDetails;
}
/** The movable part of the switch that indicates whether the switch is on or off. Renders a `<span>`. */
export declare function SwitchThumb(props: SwitchThumbProps): React.ReactElement;
export declare namespace SwitchThumb {
  type State = SwitchThumbState;
  type Props = SwitchThumbProps;
}
//#endregion