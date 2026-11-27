import { PartProps } from "../componentProps.js";
import { NumberFieldRootState } from "./types.js";
import * as React from "react";
//#region src/react/number-field/scrub-area-cursor.d.ts
/** The cursor's props: a `<span>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface NumberFieldScrubAreaCursorProps extends PartProps<"span", NumberFieldRootState> {}
/**
 * A custom element to show instead of the native cursor while the scrub area is dragged. Renders a `<span>` in a portal on
 * the document body, only while scrubbing with a mouse that holds the pointer lock. The lock may show the browser's own
 * notice; it is not used in Safari, where that notice shifts the layout (the native cursor stays, and this part renders nothing).
 */
export declare function NumberFieldScrubAreaCursor(componentProps: NumberFieldScrubAreaCursorProps): React.ReactElement | null;
export declare namespace NumberFieldScrubAreaCursor {
  var displayName: string;
}
export declare namespace NumberFieldScrubAreaCursor {
  type State = NumberFieldRootState;
  type Props = NumberFieldScrubAreaCursorProps;
}
//#endregion