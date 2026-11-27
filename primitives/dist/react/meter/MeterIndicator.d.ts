import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/meter/MeterIndicator.d.ts
/** The indicator's props: a `<div>`'s own props plus `render`, `className` and `style`. */
export interface MeterIndicatorProps extends PartProps<"div", {}> {}
/** Visualizes the position of the value along the range: its width is the value's percentage. Renders a `<div>`. */
export declare function MeterIndicator(componentProps: MeterIndicatorProps): React.ReactElement;
export declare namespace MeterIndicator {
  var displayName: string;
}
export declare namespace MeterIndicator {
  type State = {};
  type Props = MeterIndicatorProps;
}
//#endregion