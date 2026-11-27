import { PartProps } from "../componentProps.js";
import { NumberFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/number-field/input.d.ts
/** The input's props: an `<input>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface NumberFieldInputProps extends PartProps<"input", NumberFieldRootState> {}
/**
 * The native input of the number field. Renders an `<input>` (`type="text"`, a spinbutton: `role="spinbutton"` with
 * `aria-valuenow`, `aria-valuemin`, `aria-valuemax` and `aria-valuetext`, WAI-ARIA APG; Base UI adds
 * `aria-roledescription="Number field"`, kept). Keys: ArrowUp and ArrowDown step, Shift and PageUp and PageDown take the large
 * step, Alt the small one, Home and End go to min and max; Enter commits the typed text.
 */
export declare function NumberFieldInput(componentProps: NumberFieldInputProps): React.ReactElement;
export declare namespace NumberFieldInput {
  var displayName: string;
}
export declare namespace NumberFieldInput {
  type State = NumberFieldRootState;
  type Props = NumberFieldInputProps;
}
//#endregion