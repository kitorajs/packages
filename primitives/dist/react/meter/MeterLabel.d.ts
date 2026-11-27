import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/meter/MeterLabel.d.ts
/** The label's props: a `<span>`'s own props plus `render`, `className` and `style`. */
export interface MeterLabelProps extends PartProps<"span", {}> {}
/** An accessible label for the meter: the root's `aria-labelledby` points at it. Renders a `<span>`. */
export declare function MeterLabel(componentProps: MeterLabelProps): React.ReactElement;
export declare namespace MeterLabel {
  var displayName: string;
}
export declare namespace MeterLabel {
  type State = {};
  type Props = MeterLabelProps;
}
//#endregion