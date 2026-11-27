import { PartProps } from "../componentProps.js";
import { NumberFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/number-field/group.d.ts
/** The group's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface NumberFieldGroupProps extends PartProps<"div", NumberFieldRootState> {}
/** Groups the input with the increment and decrement buttons (`role="group"`). Renders a `<div>`. */
export declare function NumberFieldGroup(componentProps: NumberFieldGroupProps): React.ReactElement;
export declare namespace NumberFieldGroup {
  var displayName: string;
}
export declare namespace NumberFieldGroup {
  type State = NumberFieldRootState;
  type Props = NumberFieldGroupProps;
}
//#endregion