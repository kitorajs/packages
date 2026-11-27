import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/toast/viewport.d.ts
export interface ToastViewportState {
  /** Whether toasts are expanded in the viewport. */
  expanded: boolean;
}
/** The viewport's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ToastViewportProps extends PartProps<"div", ToastViewportState> {}
/** A container viewport for toasts. Renders a `<div>`. */
export declare function ToastViewport(componentProps: ToastViewportProps): React.ReactElement;
export declare namespace ToastViewport {
  var displayName: string;
}
export declare namespace ToastViewport {
  type State = ToastViewportState;
  type Props = ToastViewportProps;
}
//#endregion