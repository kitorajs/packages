import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/meter/MeterRoot.d.ts
export interface MeterRootProps extends PartProps<"div", {}> {
  /** Options to format the value (`Intl.NumberFormat`). Without it the value reads as a percentage of 100. */
  format?: Intl.NumberFormatOptions | undefined;
  /** Returns the human-readable text alternative for the current value (`aria-valuetext`). */
  getAriaValueText?: ((formattedValue: string, value: number) => string) | undefined;
  /** The locale `Intl.NumberFormat` formats with. Defaults to the runtime's locale. */
  locale?: Intl.LocalesArgument | undefined;
  /** The maximum value. @default 100 */
  max?: number | undefined;
  /** The minimum value. @default 0 */
  min?: number | undefined;
  /** The current value. */
  value: number;
}
/**
 * Groups all parts of the meter and provides the value to screen readers (`role="meter"`). Renders a `<div>`.
 * A meter is a scalar inside a known range (disk used, strength); for progress toward a goal use Progress.
 */
export declare function MeterRoot(componentProps: MeterRootProps): React.ReactElement;
export declare namespace MeterRoot {
  var displayName: string;
}
export declare namespace MeterRoot {
  type State = {};
  type Props = MeterRootProps;
}
//#endregion