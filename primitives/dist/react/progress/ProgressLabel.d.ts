import { PartProps } from "../componentProps.js";
import { ProgressRootState } from "./ProgressRootContext.js";
import * as React from "react";
//#region src/react/progress/ProgressLabel.d.ts
export interface ProgressLabelState extends ProgressRootState {}
/** The label's props: a `<span>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ProgressLabelProps extends PartProps<"span", ProgressLabelState> {}
/** An accessible label for the progress bar: the root's `aria-labelledby` points at it. Renders a `<span>`. */
export declare function ProgressLabel(componentProps: ProgressLabelProps): React.ReactElement;
export declare namespace ProgressLabel {
  var displayName: string;
}
export declare namespace ProgressLabel {
  type State = ProgressLabelState;
  type Props = ProgressLabelProps;
}
//#endregion