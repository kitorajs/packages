import { FieldRootState } from "../field/context.js";
import { ChangeEventDetails, GenericEventDetails } from "../eventDetails.js";
//#region src/react/number-field/types.d.ts
/** Why `onValueChange` was called. */
export type NumberFieldChangeReason = "input-change" | "input-clear" | "input-blur" | "input-paste" | "keyboard" | "increment-press" | "decrement-press" | "wheel" | "scrub" | "none";
/** Why `onValueCommitted` was called. */
export type NumberFieldCommitReason = "input-blur" | "input-clear" | "keyboard" | "increment-press" | "decrement-press" | "wheel" | "scrub" | "none";
/** The reasons a value is stepped (the details of such a change carry the `direction`). */
export type NumberFieldDirectionalReason = "increment-press" | "decrement-press" | "wheel" | "scrub" | "keyboard";
/** What `onValueChange` gets: the details, plus the `direction` (1 up, -1 down) and the `amount` when the change was a step. */
export type NumberFieldChangeEventDetails = ChangeEventDetails<NumberFieldChangeReason> & {
  direction?: 1 | -1 | undefined;
  amount?: number | undefined;
};
/** What `onValueCommitted` gets. */
export type NumberFieldCommitEventDetails = GenericEventDetails<NumberFieldCommitReason>;
/** The state every number field part exposes to `className`, `style` and `render`. */
export interface NumberFieldRootState extends FieldRootState {
  /** The raw numeric value of the field. */
  value: number | null;
  /** The formatted string value presented in the input element. */
  inputValue: string;
  /** Whether the user must enter a value before submitting a form. */
  required: boolean;
  /** Whether the user should be unable to change the field value. */
  readOnly: boolean;
  /** Whether the user is currently scrubbing the field. */
  scrubbing: boolean;
}
//#endregion