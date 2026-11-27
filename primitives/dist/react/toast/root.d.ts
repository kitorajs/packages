import { SwipeDirection } from "../../core/swipe.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { ToastObject } from "./types.js";
import * as React from "react";
//#region src/react/toast/root.d.ts
/** The toast `Root` renders (named apart from the `ToastRoot.ToastObject` alias below). */
type RootToastObject<Data extends object = any> = ToastObject<Data>;
export interface ToastRootState {
  /** The transition status of the component. */
  transitionStatus: TransitionStatus;
  /** Whether the toasts in the viewport are expanded. */
  expanded: boolean;
  /** Whether the toast was removed due to exceeding the limit. */
  limited: boolean;
  /** The type of the toast. */
  type: string | undefined;
  /** Whether the toast is being swiped. */
  swiping: boolean;
  /** The direction the toast is being swiped. */
  swipeDirection: SwipeDirection | undefined;
}
export interface ToastRootProps extends PartProps<"div", ToastRootState> {
  /** The toast to render. */
  toast: ToastObject;
  /** Direction(s) in which the toast can be swiped to dismiss. A toast with an anchor does not swipe. @default ["down", "right"] */
  swipeDirection?: SwipeDirection | SwipeDirection[] | undefined;
  /**
   * Distance (px) past which a released swipe dismisses; a function gets the element and the direction. A Kitora seam: Base UI's is fixed at 40.
   * @default 40
   */
  swipeThreshold?: number | ((element: HTMLElement, direction: SwipeDirection) => number) | undefined;
}
/** Groups all parts of an individual toast. Renders a `<div>`. */
export declare function ToastRoot(componentProps: ToastRootProps): React.ReactElement;
export declare namespace ToastRoot {
  var displayName: string;
}
export declare namespace ToastRoot {
  type ToastObject<Data extends object = any> = RootToastObject<Data>;
  type State = ToastRootState;
  type Props = ToastRootProps;
}
//#endregion
export {};