import { PartProps } from "../componentProps.js";
import { NativeButtonProps } from "../buttonProps.js";
import { NumberFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/number-field/increment.d.ts
export interface NumberFieldIncrementProps extends NativeButtonProps, PartProps<"button", NumberFieldRootState> {}
/** A stepper button that increases the value when pressed; holding it repeats. Renders a `<button>`. It stays focusable (`aria-disabled`) at the maximum. */
export declare function NumberFieldIncrement(componentProps: NumberFieldIncrementProps): React.ReactElement;
export declare namespace NumberFieldIncrement {
  var displayName: string;
}
export declare namespace NumberFieldIncrement {
  type State = NumberFieldRootState;
  type Props = NumberFieldIncrementProps;
}
//#endregion