import { PartProps } from "./componentProps.js";
import { NoneChangeEventDetails, NoneChangeReason } from "./eventDetails.js";
import * as React from "react";
//#region src/react/toggle.d.ts
export type ToggleState = {
  /** Whether the toggle is disabled. */
  disabled: boolean;
  /** Whether the toggle is pressed. */
  pressed: boolean;
};
export interface ToggleProps<Value extends string = string> extends Omit<PartProps<"button", ToggleState>, "value" | "defaultValue" | "onChange"> {
  /** Whether the toggle is currently pressed (controlled). */
  pressed?: boolean | undefined;
  /** Whether the toggle is initially pressed (uncontrolled). @default false */
  defaultPressed?: boolean | undefined;
  /** Called when the toggle is pressed on or off, with the new state and the change details (`details.cancel()` vetoes). */
  onPressedChange?: ((pressed: boolean, eventDetails: NoneChangeEventDetails) => void) | undefined;
  /** Whether the toggle ignores user interaction. @default false */
  disabled?: boolean | undefined;
  /** The value identifying this toggle in its `ToggleGroup`. */
  value?: Value | undefined;
  /** Whether the rendered element is a native `<button>` (set it false when `render` gives another element). @default true */
  nativeButton?: boolean | undefined;
  /** Accepted for compatibility with Base UI; a toggle is never submitted with a form. */
  form?: string | undefined;
}
/** A two-state button that can be on or off. Renders a `<button>`. */
export declare function Toggle<Value extends string = string>(props: Toggle.Props<Value>): React.ReactElement;
export declare namespace Toggle {
  type State = ToggleState;
  type Props<Value extends string = string> = ToggleProps<Value>;
  type ChangeEventReason = NoneChangeReason;
  type ChangeEventDetails = NoneChangeEventDetails;
}
//#endregion