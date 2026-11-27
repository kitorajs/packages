import { PartProps } from "../componentProps.js";
import { ProgressRootState } from "./ProgressRootContext.js";
import * as React from "react";
//#region src/react/progress/ProgressValue.d.ts
export interface ProgressValueState extends ProgressRootState {}
export interface ProgressValueProps extends Omit<PartProps<"span", ProgressValueState>, "children"> {
  /** Text to show instead of the formatted value: a function of the formatted value and the raw one. */
  children?: null | ((formattedValue: string | null, value: number | null) => React.ReactNode) | undefined;
}
/** A text label displaying the current value (hidden from assistive tech: the root already announces it). Renders a `<span>`. */
export declare function ProgressValue(componentProps: ProgressValueProps): React.ReactElement;
export declare namespace ProgressValue {
  var displayName: string;
}
export declare namespace ProgressValue {
  type State = ProgressValueState;
  type Props = ProgressValueProps;
}
//#endregion