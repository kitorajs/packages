import { PartProps } from "../componentProps.js";
import { NumberFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/number-field/scrub-area.d.ts
export interface NumberFieldScrubAreaProps extends PartProps<"span", NumberFieldRootState> {
  /** The direction the pointer moves to change the value. @default "horizontal" */
  direction?: "horizontal" | "vertical" | undefined;
  /** How many pixels the pointer moves per change; higher is less sensitive. @default 2 */
  pixelSensitivity?: number | undefined;
  /** How far (px) the virtual cursor may go from the centre of the area before it wraps around; default the viewport. */
  teleportDistance?: number | undefined;
}
/** An interactive area where the user can click and drag to change the field value. Renders a `<span>`. */
export declare function NumberFieldScrubArea(componentProps: NumberFieldScrubAreaProps): React.ReactElement;
export declare namespace NumberFieldScrubArea {
  var displayName: string;
}
export declare namespace NumberFieldScrubArea {
  type State = NumberFieldRootState;
  type Props = NumberFieldScrubAreaProps;
}
//#endregion