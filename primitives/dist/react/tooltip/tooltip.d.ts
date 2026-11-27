import { PopupChangeReason } from "../../core/open-change.js";
import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import { PartProps } from "../componentProps.js";
import { PayloadChildRenderFunction, PopupHandle } from "../popup/handle.js";
import { PopupChangeEventDetails, PopupRootActions } from "../popup/root.js";
import { ArrowProps, ArrowState } from "../popup/arrow.js";
import { PopupViewportProps, PopupViewportState } from "../popup/viewport.js";
import { PopupPortalProps } from "../popup/portal.js";
import { PositionerProps, PositionerState } from "../popup/positioner.js";
import * as React from "react";
//#region src/react/tooltip/tooltip.d.ts
/** Why the tooltip asked to open or close (a trigger hover or focus, the pointer leaving, Escape, a trigger press, code). */
export type TooltipChangeEventReason = PopupChangeReason;
/** What `onOpenChange` hears: the reason, the event, and `cancel()` / `preventUnmountOnClose()`. */
export type TooltipChangeEventDetails = PopupChangeEventDetails<PopupChangeReason>;
/** `actionsRef` of a tooltip root: close it, or unmount a popup kept mounted after closing. */
export type TooltipRootActions = PopupRootActions;
/** Connects a `Tooltip.Root` with `Tooltip.Trigger`s that sit elsewhere in the tree, and opens it from code. Create it with `Tooltip.createHandle()`. */
export declare class TooltipHandle<Payload = unknown> extends PopupHandle<Payload> {
  constructor();
}
/** Creates a handle to connect a `Tooltip.Root` with detached `Tooltip.Trigger`s. */
export declare function createTooltipHandle<Payload = unknown>(): TooltipHandle<Payload>;
/** Which axis the tooltip follows the cursor along: `none`, `x`, `y` or `both`. */
export type TooltipTrackCursorAxis = "none" | "x" | "y" | "both";
export interface TooltipProviderProps {
  /** How long the pointer rests on a trigger before its tooltip shows, for every tooltip below. */
  delay?: number | undefined;
  /** How long after the pointer leaves before the tooltip closes. */
  closeDelay?: number | undefined;
  /** How long the group stays warm after its last tooltip closed (a tooltip opened inside it opens at once). @default 400 */
  timeout?: number | undefined;
  /** The tooltips that share the delay. */
  children?: React.ReactNode;
}
/** Shares a delay between tooltips: once one is open, the adjacent ones show instantly. */
export declare function TooltipProvider(props: TooltipProviderProps): React.ReactElement;
export declare namespace TooltipProvider {
  var displayName: string;
}
export declare namespace TooltipProvider {
  type Props = TooltipProviderProps;
}
export interface TooltipRootProps<Payload = unknown> {
  /** Whether the tooltip is open (controlled). */
  open?: boolean | undefined;
  /** Whether it starts open (uncontrolled). @default false */
  defaultOpen?: boolean | undefined;
  /** Called when the open state is about to change; `details.cancel()` refuses it. */
  onOpenChange?: ((open: boolean, details: TooltipChangeEventDetails) => void) | undefined;
  /** Called after the open or close animation finished. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** A disabled tooltip never shows. @default false */
  disabled?: boolean | undefined;
  /** Keep the pointer from entering the popup: leaving the trigger closes it. @default false */
  disableHoverablePopup?: boolean | undefined;
  /** Follow the pointer along an axis (`none`, `x`, `y`, `both`). @default "none" */
  trackCursorAxis?: TooltipTrackCursorAxis | undefined;
  /** ID of the trigger the tooltip is attached to: with a controlled `open`, which of several triggers it shows for. */
  triggerId?: string | null | undefined;
  /** ID of the trigger the tooltip is attached to when it starts open (`defaultOpen`). */
  defaultTriggerId?: string | null | undefined;
  /** A ref to imperative actions: `close()`, and `unmount()` for a popup kept mounted with `details.preventUnmountOnClose()`. */
  actionsRef?: React.RefObject<TooltipRootActions | null> | undefined;
  /** A handle that lets `Tooltip.Trigger`s outside this Root show it (`Tooltip.createHandle()`). */
  handle?: TooltipHandle<Payload> | undefined;
  /** The content: nodes, or a function of the `payload` of the trigger the tooltip is attached to. */
  children?: React.ReactNode | PayloadChildRenderFunction<Payload>;
}
/** Groups all parts of the tooltip. Renders no element of its own. */
export declare function TooltipRoot<Payload = unknown>(props: TooltipRootProps<Payload>): React.ReactElement;
export declare namespace TooltipRoot {
  var displayName: string;
}
export declare namespace TooltipRoot {
  type Props<Payload = unknown> = TooltipRootProps<Payload>;
  type Actions = TooltipRootActions;
  type ChangeEventReason = TooltipChangeEventReason;
  type ChangeEventDetails = TooltipChangeEventDetails;
}
export interface TooltipTriggerState {
  /** Whether the tooltip is open. */
  open: boolean;
}
export interface TooltipTriggerProps<Payload = unknown> extends PartProps<"button", TooltipTriggerState> {
  /** A handle that associates this trigger with a `Tooltip.Root` elsewhere in the tree (`Tooltip.createHandle()`). */
  handle?: TooltipHandle<Payload> | undefined;
  /** What the tooltip's content receives (`children` of the Root as a function) while it is attached to this trigger. */
  payload?: Payload | undefined;
  /** How long the pointer rests on the trigger before the tooltip shows, in ms. @default 600 (the Provider's `delay` under one) */
  delay?: number | undefined;
  /** How long after the pointer leaves before it closes, in ms. @default 0 (the Provider's `closeDelay` under one) */
  closeDelay?: number | undefined;
  /** A press on the trigger closes the tooltip. @default true */
  closeOnClick?: boolean | undefined;
  /** Disable this trigger's tooltip (the Root's `disabled` applies too). */
  disabled?: boolean | undefined;
}
/**
 * The element a tooltip is attached to. Renders a `<button>`. Given a `handle` it may sit outside the Root; until that Root has mounted it
 * renders the same element with nothing to show, so the element survives the Root mounting and unmounting.
 */
export declare function TooltipTrigger<Payload = unknown>(componentProps: TooltipTriggerProps<Payload>): React.ReactElement;
export declare namespace TooltipTrigger {
  var displayName: string;
}
export declare namespace TooltipTrigger {
  type Props<Payload = unknown> = TooltipTriggerProps<Payload>;
  type State = TooltipTriggerState;
}
export type TooltipPortalProps = PopupPortalProps;
/** Moves the popup into the page's body (or `container`) while it is open. */
export declare function TooltipPortal(props: TooltipPortalProps): React.ReactNode;
export declare namespace TooltipPortal {
  var displayName: string;
}
export declare namespace TooltipPortal {
  type Props = TooltipPortalProps;
}
export type TooltipPositionerProps = PositionerProps;
export type TooltipPositionerState = PositionerState;
/** Places the tooltip against the trigger. Renders a `<div>`. */
export declare function TooltipPositioner(props: TooltipPositionerProps): React.ReactElement;
export declare namespace TooltipPositioner {
  var displayName: string;
}
export declare namespace TooltipPositioner {
  type Props = TooltipPositionerProps;
  type State = TooltipPositionerState;
}
export interface TooltipPopupState {
  /** Whether the tooltip is open. */
  open: boolean;
  /** The side of the trigger the tooltip sits on (`data-side`). */
  side: AnchoredSideRequest;
  /** The tooltip's alignment along that side (`data-align`). */
  align: AnchoredAlign;
  /** Why animations should be skipped now (`data-instant`: `delay`, `dismiss`, `tracking-cursor`...), or `undefined`. */
  instant: string | undefined;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: "starting" | "ending" | undefined;
}
/** The popup's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type TooltipPopupProps = PartProps<"div", TooltipPopupState>;
/** The tooltip's content. Renders a `<div>` with `role="tooltip"`. */
export declare function TooltipPopup(componentProps: TooltipPopupProps): React.ReactElement;
export declare namespace TooltipPopup {
  var displayName: string;
}
export declare namespace TooltipPopup {
  type Props = TooltipPopupProps;
  type State = TooltipPopupState;
}
/** The arrow's props, shared by every popup family's arrow. */
export type TooltipArrowProps = ArrowProps;
export type TooltipArrowState = ArrowState;
/** An arrow pointing at the trigger. Renders a `<div>`. */
export declare function TooltipArrow(props: TooltipArrowProps): React.ReactElement | null;
export declare namespace TooltipArrow {
  var displayName: string;
}
export declare namespace TooltipArrow {
  type Props = TooltipArrowProps;
  type State = TooltipArrowState;
}
export type TooltipViewportProps = PopupViewportProps;
export type TooltipViewportState = PopupViewportState;
/**
 * A viewport for content that animates when one tooltip is shown for several triggers (`handle` and `payload`). Put it inside the popup,
 * around the content. Renders a `<div>`.
 */
export declare function TooltipViewport(props: TooltipViewportProps): React.ReactElement;
export declare namespace TooltipViewport {
  var displayName: string;
}
export declare namespace TooltipViewport {
  type Props = TooltipViewportProps;
  type State = TooltipViewportState;
}
//#endregion