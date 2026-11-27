import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import * as React from "react";
//#region src/react/drawer/DrawerViewport.d.ts
export interface DrawerViewportState {
  /** Whether the drawer is open. */
  open: boolean;
  /** Whether this drawer sits inside another drawer or dialog. */
  nested: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
/** The viewport's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface DrawerViewportProps extends PartProps<"div", DrawerViewportState> {}
/** A positioning container for the drawer popup that can be made scrollable, and the swipe handler. Renders a `<div>`. */
export declare function DrawerViewport(componentProps: DrawerViewportProps): React.ReactElement | null;
export declare namespace DrawerViewport {
  var displayName: string;
}
export declare namespace DrawerViewport {
  type State = DrawerViewportState;
  type Props = DrawerViewportProps;
}
//#endregion