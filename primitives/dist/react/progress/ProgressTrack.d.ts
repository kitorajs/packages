import { PartProps } from "../componentProps.js";
import { ProgressRootState } from "./ProgressRootContext.js";
import * as React from "react";
//#region src/react/progress/ProgressTrack.d.ts
export interface ProgressTrackState extends ProgressRootState {}
/** The track's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ProgressTrackProps extends PartProps<"div", ProgressTrackState> {}
/** Contains the progress bar indicator. Renders a `<div>`. */
export declare function ProgressTrack(componentProps: ProgressTrackProps): React.ReactElement;
export declare namespace ProgressTrack {
  var displayName: string;
}
export declare namespace ProgressTrack {
  type State = ProgressTrackState;
  type Props = ProgressTrackProps;
}
//#endregion