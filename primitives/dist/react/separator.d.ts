import { Orientation, PartProps } from "./componentProps.js";
import * as React from "react";
//#region src/react/separator.d.ts
export interface SeparatorState {
  /** Which way the separator runs: `horizontal` or `vertical` (`data-orientation`). */
  orientation: Orientation;
}
export interface SeparatorProps extends PartProps<"div", SeparatorState> {
  /** The orientation of the separator. @default "horizontal" */
  orientation?: Orientation | undefined;
}
/** A separator element accessible to screen readers. Renders a `<div>`. */
export declare function Separator(componentProps: SeparatorProps): React.ReactElement;
export declare namespace Separator {
  var displayName: string;
}
export declare namespace Separator {
  type Props = SeparatorProps;
  type State = SeparatorState;
}
//#endregion