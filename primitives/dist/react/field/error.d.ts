import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { FieldRootState } from "./context.js";
import * as React from "react";
//#region src/react/field/error.d.ts
export interface FieldErrorState extends FieldRootState {
  /** `starting` on the first frame the message shows, `ending` while it hides, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface FieldErrorProps extends Omit<PartProps<"div", FieldErrorState>, "children"> {
  /**
   * Which failures show the message: a `ValidityState` flag (`"valueMissing"`, `"typeMismatch"`...), `true` to always show it
   * (an external library controls visibility), or omitted to show it for any failure.
   */
  match?: boolean | keyof ValidityState | undefined;
  /** The message; when omitted, the form's error for this field or the validation message is shown. */
  children?: React.ReactNode;
}
/** An error message displayed if the field control fails validation. Renders a `<div>`. */
export declare function FieldError(props: FieldErrorProps): React.ReactElement | null;
export declare namespace FieldError {
  var displayName: string;
}
export declare namespace FieldError {
  type State = FieldErrorState;
  type Props = FieldErrorProps;
}
//#endregion