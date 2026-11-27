import { PartProps } from "../componentProps.js";
import { ProgressRootState } from "./ProgressRootContext.js";
import * as React from "react";
//#region src/react/progress/ProgressIndicator.d.ts
export interface ProgressIndicatorState extends ProgressRootState {}
/** The indicator's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ProgressIndicatorProps extends PartProps<"div", ProgressIndicatorState> {}
/** Visualizes the completion status of the task: its width is the value's percentage. Renders a `<div>`. */
export declare function ProgressIndicator(componentProps: ProgressIndicatorProps): React.ReactElement;
export declare namespace ProgressIndicator {
  var displayName: string;
}
export declare namespace ProgressIndicator {
  type State = ProgressIndicatorState;
  type Props = ProgressIndicatorProps;
}
//#endregion