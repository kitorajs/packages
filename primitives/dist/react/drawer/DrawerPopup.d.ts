import { SwipeDirection } from "../../core/swipe.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { PopupProps } from "../dialog/parts.js";
import "../dialog/internal.js";
import * as React from "react";
//#region src/react/drawer/DrawerPopup.d.ts
export interface DrawerPopupState {
  /** Whether the drawer is open. */
  open: boolean;
  /** Whether this drawer sits inside another drawer or dialog. */
  nested: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
  /** At the full-height snap point. */
  expanded: boolean;
  /** Whether a drawer nested inside this one is open (`data-nested-drawer-open`). */
  nestedDrawerOpen: boolean;
  /** A drawer nested in this one is being swiped. */
  nestedDrawerSwiping: boolean;
  /** The direction the drawer is dismissed toward (`data-swipe-direction`). */
  swipeDirection: SwipeDirection;
  /** Whether the drawer is being swiped (`data-swiping`). */
  swiping: boolean;
}
export interface DrawerPopupProps extends PopupProps<DrawerPopupState> {}
/** A container for the drawer contents. Renders a `<div>`. */
export declare function DrawerPopup(componentProps: DrawerPopupProps): React.ReactElement | null;
export declare namespace DrawerPopup {
  var displayName: string;
}
export declare namespace DrawerPopup {
  type State = DrawerPopupState;
  type Props = DrawerPopupProps;
}
export interface DrawerBackdropState {
  /** Whether the drawer is open. */
  open: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface DrawerBackdropProps extends PartProps<"div", DrawerBackdropState> {
  /** Render the backdrop of a nested drawer too. @default false */
  forceRender?: boolean | undefined;
}
/** An overlay displayed beneath the popup; `--drawer-swipe-progress` (0 to 1) follows the swipe. Renders a `<div>`. */
export declare function DrawerBackdrop(componentProps: DrawerBackdropProps): React.ReactElement | null;
export declare namespace DrawerBackdrop {
  var displayName: string;
}
export declare namespace DrawerBackdrop {
  type State = DrawerBackdropState;
  type Props = DrawerBackdropProps;
}
export interface DrawerContentState {}
/** The content's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface DrawerContentProps extends PartProps<"div", DrawerContentState> {}
/** The drawer's scrolling content: a mouse press that starts here never swipes the drawer. Renders a `<div>`. */
export declare function DrawerContent(componentProps: DrawerContentProps): React.ReactElement;
export declare namespace DrawerContent {
  var displayName: string;
}
export declare namespace DrawerContent {
  type State = DrawerContentState;
  type Props = DrawerContentProps;
}
//#endregion