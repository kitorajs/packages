import { PartProps } from "../componentProps.js";
import { NativeButtonProps } from "../buttonProps.js";
import * as React from "react";
//#region src/react/toast/parts.d.ts
export interface ToastContentState {
  /** Whether the toasts in the viewport are expanded. */
  expanded: boolean;
  /** Whether the toast is behind the frontmost toast in the stack. */
  behind: boolean;
}
/** The content's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ToastContentProps extends PartProps<"div", ToastContentState> {}
/** A container for the contents of a toast. Renders a `<div>`. */
export declare function ToastContent(componentProps: ToastContentProps): React.ReactElement;
export declare namespace ToastContent {
  var displayName: string;
}
export declare namespace ToastContent {
  type State = ToastContentState;
  type Props = ToastContentProps;
}
export interface ToastTitleState {
  /** The type of the toast. */
  type: string | undefined;
}
/** The title's props: an `<h2>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ToastTitleProps extends PartProps<"h2", ToastTitleState> {}
/** A title that labels the toast. Renders an `<h2>`; nothing when the toast has no title and no children are given. */
export declare function ToastTitle(componentProps: ToastTitleProps): React.ReactElement | null;
export declare namespace ToastTitle {
  var displayName: string;
}
export declare namespace ToastTitle {
  type State = ToastTitleState;
  type Props = ToastTitleProps;
}
export interface ToastDescriptionState {
  /** The type of the toast. */
  type: string | undefined;
}
/** The description's props: a `<p>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ToastDescriptionProps extends PartProps<"p", ToastDescriptionState> {}
/** A description that describes the toast; the message when there is no title. Renders a `<p>`; nothing when the toast has no description and no children are given. */
export declare function ToastDescription(componentProps: ToastDescriptionProps): React.ReactElement | null;
export declare namespace ToastDescription {
  var displayName: string;
}
export declare namespace ToastDescription {
  type State = ToastDescriptionState;
  type Props = ToastDescriptionProps;
}
export interface ToastActionState {
  /** The type of the toast. */
  type: string | undefined;
}
export interface ToastActionProps extends NativeButtonProps, PartProps<"button", ToastActionState> {}
/** Performs an action when clicked. Renders a `<button>` with the toast's `actionProps`; nothing when there is no label. */
export declare function ToastAction(componentProps: ToastActionProps): React.ReactElement | null;
export declare namespace ToastAction {
  var displayName: string;
}
export declare namespace ToastAction {
  type State = ToastActionState;
  type Props = ToastActionProps;
}
export interface ToastCloseState {
  /** The type of the toast. */
  type: string | undefined;
}
export interface ToastCloseProps extends NativeButtonProps, PartProps<"button", ToastCloseState> {}
/** Closes the toast when clicked. Renders a `<button>`. */
export declare function ToastClose(componentProps: ToastCloseProps): React.ReactElement;
export declare namespace ToastClose {
  var displayName: string;
}
export declare namespace ToastClose {
  type State = ToastCloseState;
  type Props = ToastCloseProps;
}
//#endregion