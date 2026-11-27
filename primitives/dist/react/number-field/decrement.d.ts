import { PartProps } from "../componentProps.js";
import { NativeButtonProps } from "../buttonProps.js";
import { NumberFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/number-field/decrement.d.ts
export interface NumberFieldDecrementProps extends NativeButtonProps, PartProps<"button", NumberFieldRootState> {}
/** A stepper button that decreases the value when pressed; holding it repeats. Renders a `<button>`. It stays focusable (`aria-disabled`) at the minimum. */
export declare function NumberFieldDecrement(componentProps: NumberFieldDecrementProps): React.ReactElement;
export declare namespace NumberFieldDecrement {
  var displayName: string;
}
export declare namespace NumberFieldDecrement {
  type State = NumberFieldRootState;
  type Props = NumberFieldDecrementProps;
}
//#endregion