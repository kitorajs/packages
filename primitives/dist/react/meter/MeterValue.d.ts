import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/meter/MeterValue.d.ts
export interface MeterValueProps extends Omit<PartProps<"span", {}>, "children"> {
  /** Text to show instead of the formatted value: a function of the formatted value and the raw one. */
  children?: null | ((formattedValue: string, value: number) => React.ReactNode) | undefined;
}
/** A text element displaying the current value (hidden from assistive tech: the root already announces it). Renders a `<span>`. */
export declare function MeterValue(componentProps: MeterValueProps): React.ReactElement;
export declare namespace MeterValue {
  var displayName: string;
}
export declare namespace MeterValue {
  type State = {};
  type Props = MeterValueProps;
}
//#endregion