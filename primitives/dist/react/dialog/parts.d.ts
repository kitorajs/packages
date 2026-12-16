import { PortalContainerOption } from "../../dom/portal-container.js";
import { PortalAttributes } from "../portal.js";
import "../types.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { DialogHandle } from "./DialogRoot.js";
import { FinalFocusProp, InitialFocusProp } from "../focus-props.js";
import "./context.js";
import * as React from "react";
//#region src/react/dialog/parts.d.ts
export interface DialogTriggerState {
  /** Whether the trigger does nothing. */
  disabled: boolean;
  /** Whether the dialog is open. */
  open: boolean;
}
export interface DialogTriggerProps<Payload = unknown> extends PartProps<"button", DialogTriggerState> {
  /** Whether the trigger does nothing. @default false */
  disabled?: boolean | undefined;
  /** Set to `false` when `render` is not a native `<button>`: the part then supplies role, tab stop and Enter / Space. @default true */
  nativeButton?: boolean | undefined;
  /** A handle that associates this trigger with a dialog Root elsewhere in the tree (`Dialog.createHandle()`). */
  handle?: DialogHandle<Payload> | undefined;
  /** What the dialog's content receives (`children` of the Root as a function) while it is attached to this trigger. */
  payload?: Payload | undefined;
}
/**
 * A button that opens the dialog. Renders a `<button>`. Given a `handle` it may sit outside the Root; until that Root has mounted it renders
 * the same element with nothing to open, so the element survives the Root mounting and unmounting.
 */
export declare function DialogTrigger<Payload = unknown>(componentProps: DialogTriggerProps<Payload>): React.ReactElement;
export declare namespace DialogTrigger {
  var displayName: string;
}
export declare namespace DialogTrigger {
  type State = DialogTriggerState;
  type Props<Payload = unknown> = DialogTriggerProps<Payload>;
}
export interface DialogPortalState {}
export interface DialogPortalProps extends PortalAttributes {
  /** Render the popup even while the dialog is closed (hidden). @default false */
  keepMounted?: boolean | undefined;
  /** Where to render: an element, a shadow root, or a function that returns one. Default `document.body`. */
  container?: PortalContainerOption | undefined;
  /** The popup, viewport and backdrop to move. */
  children?: React.ReactNode;
}
/** Moves the popup to a different part of the DOM (the end of `<body>` by default). A dialog is fixed to the viewport, so a scope's `PortalHost` does not take it: it stays in the body and wears the scope's attributes. */
export declare function DialogPortal(props: DialogPortalProps): React.ReactElement | null;
export declare namespace DialogPortal {
  var displayName: string;
}
export declare namespace DialogPortal {
  type State = DialogPortalState;
  type Props = DialogPortalProps;
}
export interface DialogBackdropState {
  /** Whether the dialog is open. */
  open: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface DialogBackdropProps extends PartProps<"div", DialogBackdropState> {
  /** Render the backdrop of a nested dialog too (by default only the outermost one draws one). @default false */
  forceRender?: boolean | undefined;
}
/** An overlay displayed beneath the popup. Renders a `<div>`. */
export declare function DialogBackdrop(componentProps: DialogBackdropProps): React.ReactElement | null;
export declare namespace DialogBackdrop {
  var displayName: string;
}
export declare namespace DialogBackdrop {
  type State = DialogBackdropState;
  type Props = DialogBackdropProps;
}
export interface DialogViewportState {
  /** Whether the dialog is open. */
  open: boolean;
  /** Whether this dialog sits inside another dialog. */
  nested: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
  /** Whether a dialog nested inside this one is open (`data-nested-dialog-open`). */
  nestedDialogOpen: boolean;
}
/** The viewport's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface DialogViewportProps extends PartProps<"div", DialogViewportState> {}
/** A positioning container for the popup that can be made scrollable. Renders a `<div>`. */
export declare function DialogViewport(componentProps: DialogViewportProps): React.ReactElement | null;
export declare namespace DialogViewport {
  var displayName: string;
}
export declare namespace DialogViewport {
  type State = DialogViewportState;
  type Props = DialogViewportProps;
}
export interface DialogPopupState {
  /** Whether the dialog is open. */
  open: boolean;
  /** Whether this dialog sits inside another dialog. */
  nested: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
  /** Whether a dialog nested inside this one is open (`data-nested-dialog-open`). */
  nestedDialogOpen: boolean;
}
export interface PopupFocusProps {
  /**
   * What to focus when the dialog opens: `false` nothing; `true` the first tab stop; an element (a ref); or a
   * function of how it was opened that returns an element, `true` for the default, or `false` for nothing.
   * Default: the popup itself when opened by touch (no on-screen keyboard), else the first tab stop, unless that tab stop
   * would only show once the dialog scrolls inside itself: then the popup, so a tall dialog opens at its top (its title).
   */
  initialFocus?: InitialFocusProp | undefined;
  /**
   * Where focus goes when the dialog closes: `false` nowhere; an element (a ref); or a function of how it
   * closed that returns an element, `true` for the default, or `false` for nothing. Default: the element that
   * had focus when it opened, else the trigger.
   */
  finalFocus?: FinalFocusProp | undefined;
}
/** The props of any modal's popup: a `<div>` with `render`, state-aware `className` and `style`, and the two focus props. */
export type PopupProps<State> = PartProps<"div", State> & PopupFocusProps;
export interface DialogPopupProps extends PartProps<"div", DialogPopupState>, PopupFocusProps {}
/** A container for the dialog contents. Renders a `<div>`. */
export declare function DialogPopup(componentProps: DialogPopupProps): React.ReactElement | null;
export declare namespace DialogPopup {
  var displayName: string;
}
export declare namespace DialogPopup {
  type State = DialogPopupState;
  type Props = DialogPopupProps;
}
export interface DialogTitleState {}
/** The title's props: an `<h2>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface DialogTitleProps extends PartProps<"h2", DialogTitleState> {}
/** A heading that labels the dialog (its `aria-labelledby`). Renders an `<h2>`. */
export declare function DialogTitle(componentProps: DialogTitleProps): React.ReactElement;
export declare namespace DialogTitle {
  var displayName: string;
}
export declare namespace DialogTitle {
  type State = DialogTitleState;
  type Props = DialogTitleProps;
}
export interface DialogDescriptionState {}
/** The description's props: a `<p>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface DialogDescriptionProps extends PartProps<"p", DialogDescriptionState> {}
/** A paragraph with more about the dialog (its `aria-describedby`). Renders a `<p>`. */
export declare function DialogDescription(componentProps: DialogDescriptionProps): React.ReactElement;
export declare namespace DialogDescription {
  var displayName: string;
}
export declare namespace DialogDescription {
  type State = DialogDescriptionState;
  type Props = DialogDescriptionProps;
}
export interface DialogCloseState {
  /** Whether the button does nothing. */
  disabled: boolean;
}
export interface DialogCloseProps extends PartProps<"button", DialogCloseState> {
  /** Whether the button does nothing. @default false */
  disabled?: boolean | undefined;
  /** Set to `false` when `render` is not a native `<button>`. @default true */
  nativeButton?: boolean | undefined;
}
/** A button that closes the dialog. Renders a `<button>`. */
export declare function DialogClose(componentProps: DialogCloseProps): React.ReactElement;
export declare namespace DialogClose {
  var displayName: string;
}
export declare namespace DialogClose {
  type State = DialogCloseState;
  type Props = DialogCloseProps;
}
//#endregion