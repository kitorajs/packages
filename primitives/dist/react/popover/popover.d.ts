import { PopupChangeReason } from "../../core/open-change.js";
import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import { PartProps } from "../componentProps.js";
import { PayloadChildRenderFunction, PopupHandle } from "../popup/handle.js";
import { FinalFocusProp, InitialFocusProp } from "../focus-props.js";
import { PopupChangeEventDetails, PopupRootActions } from "../popup/root.js";
import { ArrowProps, ArrowState } from "../popup/arrow.js";
import { PopupBackdropProps, PopupBackdropState } from "../popup/backdrop.js";
import { PopupViewportProps, PopupViewportState } from "../popup/viewport.js";
import { PopupPortalProps } from "../popup/portal.js";
import { PositionerProps, PositionerState } from "../popup/positioner.js";
import * as React from "react";
//#region src/react/popover/popover.d.ts
/** Why the popover asked to open or close (a trigger press or hover, an outside press, Escape, focus leaving, code). */
export type PopoverChangeEventReason = PopupChangeReason;
/** What `onOpenChange` hears: the reason, the event, and `cancel()` / `preventUnmountOnClose()`. */
export type PopoverChangeEventDetails = PopupChangeEventDetails<PopupChangeReason>;
/** `actionsRef` of a popover root: close it, or unmount a popup kept mounted after closing. */
export type PopoverRootActions = PopupRootActions;
/** Connects a `Popover.Root` with `Popover.Trigger`s that sit elsewhere in the tree, and opens it from code. Create it with `Popover.createHandle()`. */
export declare class PopoverHandle<Payload = unknown> extends PopupHandle<Payload> {
  constructor();
}
/** Creates a handle to connect a `Popover.Root` with detached `Popover.Trigger`s. */
export declare function createPopoverHandle<Payload = unknown>(): PopoverHandle<Payload>;
export interface PopoverRootProps<Payload = unknown> {
  /** Whether the popover is open (controlled). */
  open?: boolean | undefined;
  /** Whether it starts open (uncontrolled). @default false */
  defaultOpen?: boolean | undefined;
  /** Called when the open state is about to change; `details.cancel()` refuses it. */
  onOpenChange?: ((open: boolean, details: PopoverChangeEventDetails) => void) | undefined;
  /** Called after the open or close animation finished. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /**
   * `false` (default): the page stays live and focus leaving closes it. `true`: scroll is locked and an invisible
   * backdrop blocks the page; with a Close part focus is trapped and the page hidden from assistive technology.
   * `"trap-focus"`: focus is trapped (with a Close part), the page stays scrollable. @default false
   */
  modal?: boolean | "trap-focus" | undefined;
  /**
   * Kitora's own prop (Base UI has none): the id of a dismiss layer an owner already added to the model, which
   * this popover then ADOPTS instead of adding its own. `@kitora/overlay` passes its entry's id, so the stack
   * stays the one owner of which layer is active and in what order; a standalone popover leaves it out.
   */
  layerId?: string | undefined;
  /** ID of the trigger the popover is attached to: with a controlled `open`, which of several triggers it opens from. */
  triggerId?: string | null | undefined;
  /** ID of the trigger the popover is attached to when it starts open (`defaultOpen`). */
  defaultTriggerId?: string | null | undefined;
  /** A ref to imperative actions: `close()`, and `unmount()` for a popup kept mounted with `details.preventUnmountOnClose()`. */
  actionsRef?: React.RefObject<PopoverRootActions | null> | undefined;
  /** A handle that lets `Popover.Trigger`s outside this Root open it (`Popover.createHandle()`). */
  handle?: PopoverHandle<Payload> | undefined;
  /** The content: nodes, or a function of the `payload` of the trigger the popover is attached to. */
  children?: React.ReactNode | PayloadChildRenderFunction<Payload>;
}
/** Groups all parts of the popover. Renders no element of its own. */
export declare function PopoverRoot<Payload = unknown>(props: PopoverRootProps<Payload>): React.ReactElement;
export declare namespace PopoverRoot {
  var displayName: string;
}
export declare namespace PopoverRoot {
  type Props<Payload = unknown> = PopoverRootProps<Payload>;
  type Actions = PopoverRootActions;
  type ChangeEventReason = PopoverChangeEventReason;
  type ChangeEventDetails = PopoverChangeEventDetails;
}
export interface PopoverTriggerState {
  /** Whether the trigger does nothing. */
  disabled: boolean;
  /** Whether the popover is open. */
  open: boolean;
}
export interface PopoverTriggerProps<Payload = unknown> extends PartProps<"button", PopoverTriggerState> {
  /** A handle that associates this trigger with a `Popover.Root` elsewhere in the tree (`Popover.createHandle()`). */
  handle?: PopoverHandle<Payload> | undefined;
  /** What the popover's content receives (`children` of the Root as a function) while it is attached to this trigger. */
  payload?: Payload | undefined;
  /** Disables the trigger. @default false */
  disabled?: boolean | undefined;
  /** Whether the rendered element is a native `<button>`; false adds `role="button"` and keyboard activation. @default true */
  nativeButton?: boolean | undefined;
  /** Open on hover as well as on press. @default false */
  openOnHover?: boolean | undefined;
  /** How long the pointer must rest on the trigger before it opens, in ms. @default 300 */
  delay?: number | undefined;
  /** How long after the pointer leaves before it closes, in ms. @default 0 */
  closeDelay?: number | undefined;
}
/**
 * A button that opens the popover. Renders a `<button>`. Given a `handle` it may sit outside the Root; until that Root has mounted it renders
 * the same element with nothing to open, so the element survives the Root mounting and unmounting (focus stays on it).
 */
export declare function PopoverTrigger<Payload = unknown>(componentProps: PopoverTriggerProps<Payload>): React.ReactElement;
export declare namespace PopoverTrigger {
  var displayName: string;
}
export declare namespace PopoverTrigger {
  type Props<Payload = unknown> = PopoverTriggerProps<Payload>;
  type State = PopoverTriggerState;
}
export type PopoverPortalProps = PopupPortalProps;
/** Moves the popup into the page's body (or `container`) while it is open. */
export declare function PopoverPortal(props: PopoverPortalProps): React.ReactNode;
export declare namespace PopoverPortal {
  var displayName: string;
}
export declare namespace PopoverPortal {
  type Props = PopoverPortalProps;
}
export type PopoverPositionerProps = PositionerProps;
export type PopoverPositionerState = PositionerState;
/** Places the popup against the trigger. Renders a `<div>`. */
export declare function PopoverPositioner(props: PopoverPositionerProps): React.ReactElement;
export declare namespace PopoverPositioner {
  var displayName: string;
}
export declare namespace PopoverPositioner {
  type Props = PopoverPositionerProps;
  type State = PopoverPositionerState;
}
export interface PopoverPopupState {
  /** Whether the popover is open. */
  open: boolean;
  /** The side of the trigger the popup sits on (`data-side`). */
  side: AnchoredSideRequest;
  /** The popup's alignment along that side (`data-align`). */
  align: AnchoredAlign;
  /** Why animations should be skipped now (`data-instant`: `click`, `dismiss`...), or `undefined`. */
  instant: string | undefined;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: "starting" | "ending" | undefined;
}
export interface PopoverPopupProps extends PartProps<"div", PopoverPopupState> {
  /**
   * Where focus goes on open: `true` (default: the first tabbable, else the popup; a touch open focuses the popup, and so
   * does a first tabbable that would only show once the popup scrolls inside itself, so a tall popup opens at its top),
   * `false` (stay where it is), an element ref, or a function of how it was opened.
   */
  initialFocus?: InitialFocusProp | undefined;
  /** Where focus goes on close: `true` (default: the trigger), `false`, an element ref, or a function. */
  finalFocus?: FinalFocusProp | undefined;
}
/** The popover's content. Renders a `<div>` with `role="dialog"`. */
export declare function PopoverPopup(componentProps: PopoverPopupProps): React.ReactElement;
export declare namespace PopoverPopup {
  var displayName: string;
}
export declare namespace PopoverPopup {
  type Props = PopoverPopupProps;
  type State = PopoverPopupState;
}
/** The arrow's props, shared by every popup family's arrow. */
export type PopoverArrowProps = ArrowProps;
export type PopoverArrowState = ArrowState;
/** An arrow pointing at the trigger. Renders a `<div>`. */
export declare function PopoverArrow(props: PopoverArrowProps): React.ReactElement | null;
export declare namespace PopoverArrow {
  var displayName: string;
}
export declare namespace PopoverArrow {
  type Props = PopoverArrowProps;
  type State = PopoverArrowState;
}
/** The backdrop's props, shared by every popup family's backdrop. */
export type PopoverBackdropProps = PopupBackdropProps;
export type PopoverBackdropState = PopupBackdropState;
/** An overlay displayed beneath the popover. Renders a `<div>`. */
export declare function PopoverBackdrop(props: PopoverBackdropProps): React.ReactElement;
export declare namespace PopoverBackdrop {
  var displayName: string;
}
export declare namespace PopoverBackdrop {
  type Props = PopoverBackdropProps;
  type State = PopoverBackdropState;
}
export type PopoverViewportProps = PopupViewportProps;
export type PopoverViewportState = PopupViewportState;
/**
 * A viewport for content that animates when one popover is opened by several triggers (`handle` and `payload`). Put it inside the popup,
 * around the content. Renders a `<div>`.
 */
export declare function PopoverViewport(props: PopoverViewportProps): React.ReactElement;
export declare namespace PopoverViewport {
  var displayName: string;
}
export declare namespace PopoverViewport {
  type Props = PopoverViewportProps;
  type State = PopoverViewportState;
}
/** The title's props: an `<h2>`'s own props plus `render`, `className` and `style`. */
export interface PopoverTitleProps extends PartProps<"h2", Record<string, never>> {}
/** A heading that labels the popover. Renders an `<h2>`. */
export declare function PopoverTitle(componentProps: PopoverTitleProps): React.ReactElement;
export declare namespace PopoverTitle {
  var displayName: string;
}
export declare namespace PopoverTitle {
  type Props = PopoverTitleProps;
}
/** The description's props: a `<p>`'s own props plus `render`, `className` and `style`. */
export interface PopoverDescriptionProps extends PartProps<"p", Record<string, never>> {}
/** A paragraph with description text for the popover. Renders a `<p>`. */
export declare function PopoverDescription(componentProps: PopoverDescriptionProps): React.ReactElement;
export declare namespace PopoverDescription {
  var displayName: string;
}
export declare namespace PopoverDescription {
  type Props = PopoverDescriptionProps;
}
export interface PopoverCloseState {
  /** Whether the button does nothing. */
  disabled: boolean;
}
export interface PopoverCloseProps extends PartProps<"button", PopoverCloseState> {
  /** Whether the button does nothing. @default false */
  disabled?: boolean | undefined;
  /** Whether the rendered element is a native `<button>` (set it false when `render` gives another element). @default true */
  nativeButton?: boolean | undefined;
}
/** A button that closes the popover. Renders a `<button>`. */
export declare function PopoverClose(componentProps: PopoverCloseProps): React.ReactElement;
export declare namespace PopoverClose {
  var displayName: string;
}
export declare namespace PopoverClose {
  type Props = PopoverCloseProps;
  type State = PopoverCloseState;
}
//#endregion