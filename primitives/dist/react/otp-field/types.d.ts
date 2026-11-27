import { OTPValidationType } from "../../core/otp.js";
import { FieldRootState } from "../field/context.js";
import { ChangeEventDetails, GenericEventDetails } from "../eventDetails.js";
//#region src/react/otp-field/types.d.ts
/** Why the code changed: typing, clearing, pasting, or a key such as Backspace. */
export type OTPFieldChangeReason = "input-change" | "input-clear" | "input-paste" | "keyboard";
/** Why input was refused: typed or pasted characters the `validationType` does not accept. */
export type OTPFieldInvalidReason = "input-change" | "input-paste";
/** Why the code became complete; one of the change reasons. */
export type OTPFieldCompleteReason = "input-change" | "input-paste" | "keyboard" | "input-clear";
/** What `onValueChange` hears: the reason, the event, and `cancel()`. */
export type OTPFieldChangeEventDetails = ChangeEventDetails<OTPFieldChangeReason>;
/** What `onValueInvalid` hears: the reason and the event. */
export type OTPFieldInvalidEventDetails = GenericEventDetails<OTPFieldInvalidReason>;
/** What `onValueComplete` hears: the reason and the event. */
export type OTPFieldCompleteEventDetails = GenericEventDetails<OTPFieldCompleteReason>;
/** The state the root and its parts expose to `className`, `style` and `render`. */
export interface OTPFieldRootState extends FieldRootState {
  /** Whether every slot is filled. */
  complete: boolean;
  /** Whether the field ignores user interaction. */
  disabled: boolean;
  /** The number of slots. */
  length: number;
  /** Whether the user cannot change the code. */
  readOnly: boolean;
  /** Whether every slot must be filled before the form submits. */
  required: boolean;
  /** The code typed so far. */
  value: string;
}
/** One slot's state: the root's with the slot's own character and place. */
export interface OTPFieldInputState extends OTPFieldRootState {
  /** The slot's character (the root's `value` is the whole code). */
  value: string;
  /** The slot's place, from 0. */
  index: number;
}
//#endregion