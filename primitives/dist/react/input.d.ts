import { FieldControlChangeReason, FieldControlProps, FieldControlState } from "./field/control.js";
import * as React from "react";
//#region src/react/input.d.ts
/** The state an input exposes to `className`, `style` and `render`: the field's state (constant but for `disabled` outside a Field). */
export type InputState = FieldControlState;
/** Why `onValueChange` was called. */
export type InputChangeReason = FieldControlChangeReason;
export type InputProps = FieldControlProps;
/** A native input element that automatically works with Field. Renders an `<input>`. */
export declare function Input(props: InputProps): React.ReactElement;
export declare namespace Input {
  var displayName: string;
}
export declare namespace Input {
  type Props = InputProps;
  type State = InputState;
}
//#endregion