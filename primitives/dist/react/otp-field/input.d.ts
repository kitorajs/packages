import { PartProps } from "../componentProps.js";
import { OTPFieldInputState } from "./types.js";
import * as React from "react";
//#region src/react/otp-field/input.d.ts
export interface OTPFieldInputProps extends PartProps<"input", OTPFieldInputState> {
  /**
   * The slot's place when it is known at render time (Kitora): the first render and a server render then show the
   * slot's character; without it the place is read from the DOM order after the slots mount.
   */
  index?: number | undefined;
}
/**
 * One character of the code. Renders an `<input>` (one per `length` of the root). Typing replaces the slot's character and
 * moves on; pasting or autofilling spreads a whole code from the slot; Backspace and Delete remove a character and step back;
 * the arrow keys, Home and End move between slots. Only the slot that holds the caret is in the tab order.
 */
export declare function OTPFieldInput(componentProps: OTPFieldInputProps): React.ReactElement;
export declare namespace OTPFieldInput {
  var displayName: string;
}
export declare namespace OTPFieldInput {
  type State = OTPFieldInputState;
  type Props = OTPFieldInputProps;
}
//#endregion