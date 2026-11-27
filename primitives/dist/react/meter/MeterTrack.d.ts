import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/meter/MeterTrack.d.ts
/** The track's props: a `<div>`'s own props plus `render`, `className` and `style`. */
export interface MeterTrackProps extends PartProps<"div", {}> {}
/** Contains the meter indicator and represents the entire range of the meter. Renders a `<div>`. */
export declare function MeterTrack(componentProps: MeterTrackProps): React.ReactElement;
export declare namespace MeterTrack {
  var displayName: string;
}
export declare namespace MeterTrack {
  type State = {};
  type Props = MeterTrackProps;
}
//#endregion