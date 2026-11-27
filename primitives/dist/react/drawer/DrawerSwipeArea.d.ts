import { SwipeDirection } from "../../core/swipe.js";
import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/drawer/DrawerSwipeArea.d.ts
export interface DrawerSwipeAreaState {
  /** The drawer is open. */
  open: boolean;
  /** A swipe from this area is in progress. */
  swiping: boolean;
  /** The direction the swipe travels to open the drawer. */
  swipeDirection: SwipeDirection;
  /** Whether the swipe area does nothing. */
  disabled: boolean;
}
export interface DrawerSwipeAreaProps extends PartProps<"div", DrawerSwipeAreaState> {
  /** Whether the swipe area does nothing. @default false */
  disabled?: boolean | undefined;
  /** The direction the swipe travels to open the drawer. Default: the opposite of the drawer's `swipeDirection` (a bottom drawer opens by swiping up). */
  swipeDirection?: SwipeDirection | undefined;
}
/** An invisible area that listens for swipe gestures to open the drawer. Renders a `<div>`. */
export declare function DrawerSwipeArea(componentProps: DrawerSwipeAreaProps): React.ReactElement | null;
export declare namespace DrawerSwipeArea {
  var displayName: string;
}
export declare namespace DrawerSwipeArea {
  type State = DrawerSwipeAreaState;
  type Props = DrawerSwipeAreaProps;
}
//#endregion