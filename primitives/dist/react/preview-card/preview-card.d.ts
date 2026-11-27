import { PopupChangeReason } from "../../core/open-change.js";
import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import { PartProps } from "../componentProps.js";
import { PayloadChildRenderFunction, PopupHandle } from "../popup/handle.js";
import { PopupChangeEventDetails, PopupRootActions } from "../popup/root.js";
import { ArrowProps, ArrowState } from "../popup/arrow.js";
import { PopupBackdropProps, PopupBackdropState } from "../popup/backdrop.js";
import { PopupViewportProps, PopupViewportState } from "../popup/viewport.js";
import { PopupPortalProps } from "../popup/portal.js";
import { PositionerProps, PositionerState } from "../popup/positioner.js";
import * as React from "react";
//#region src/react/preview-card/preview-card.d.ts
/** Why the card asked to open or close (a trigger hover or focus, the pointer leaving, Escape, an outside press, code). */
export type PreviewCardChangeEventReason = PopupChangeReason;
/** What `onOpenChange` hears: the reason, the event, and `cancel()` / `preventUnmountOnClose()`. */
export type PreviewCardChangeEventDetails = PopupChangeEventDetails<PopupChangeReason>;
/** `actionsRef` of a preview card root: close it, or unmount a popup kept mounted after closing. */
export type PreviewCardRootActions = PopupRootActions;
/** Connects a `PreviewCard.Root` with `PreviewCard.Trigger`s that sit elsewhere in the tree, and opens it from code. Create it with `PreviewCard.createHandle()`. */
export declare class PreviewCardHandle<Payload = unknown> extends PopupHandle<Payload> {
  constructor();
}
/** Creates a handle to connect a `PreviewCard.Root` with detached `PreviewCard.Trigger`s. */
export declare function createPreviewCardHandle<Payload = unknown>(): PreviewCardHandle<Payload>;
export interface PreviewCardRootProps<Payload = unknown> {
  /** Whether the card is open (controlled). */
  open?: boolean | undefined;
  /** Whether it starts open (uncontrolled). @default false */
  defaultOpen?: boolean | undefined;
  /** Called when the open state is about to change; `details.cancel()` refuses it. */
  onOpenChange?: ((open: boolean, details: PreviewCardChangeEventDetails) => void) | undefined;
  /** Called after the open or close animation finished. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** ID of the trigger the card is attached to: with a controlled `open`, which of several triggers it previews for. */
  triggerId?: string | null | undefined;
  /** ID of the trigger the card is attached to when it starts open (`defaultOpen`). */
  defaultTriggerId?: string | null | undefined;
  /** A ref to imperative actions: `close()`, and `unmount()` for a popup kept mounted with `details.preventUnmountOnClose()`. */
  actionsRef?: React.RefObject<PreviewCardRootActions | null> | undefined;
  /** A handle that lets `PreviewCard.Trigger`s outside this Root open it (`PreviewCard.createHandle()`). */
  handle?: PreviewCardHandle<Payload> | undefined;
  /** The content: nodes, or a function of the `payload` of the trigger the card is attached to. */
  children?: React.ReactNode | PayloadChildRenderFunction<Payload>;
}
/** Groups all parts of the preview card. Renders no element of its own. */
export declare function PreviewCardRoot<Payload = unknown>(props: PreviewCardRootProps<Payload>): React.ReactElement;
export declare namespace PreviewCardRoot {
  var displayName: string;
}
export declare namespace PreviewCardRoot {
  type Props<Payload = unknown> = PreviewCardRootProps<Payload>;
  type Actions = PreviewCardRootActions;
  type ChangeEventReason = PreviewCardChangeEventReason;
  type ChangeEventDetails = PreviewCardChangeEventDetails;
}
export interface PreviewCardTriggerState {
  /** Whether the card is open. */
  open: boolean;
}
export interface PreviewCardTriggerProps<Payload = unknown> extends PartProps<"a", PreviewCardTriggerState> {
  /** A handle that associates this trigger with a `PreviewCard.Root` elsewhere in the tree (`PreviewCard.createHandle()`). */
  handle?: PreviewCardHandle<Payload> | undefined;
  /** What the card's content receives (`children` of the Root as a function) while it is attached to this trigger. */
  payload?: Payload | undefined;
  /** How long the pointer or focus must stay before the card opens, in ms. @default 600 */
  delay?: number | undefined;
  /** How long after the pointer leaves before the card closes, in ms. @default 300 */
  closeDelay?: number | undefined;
}
/**
 * A link that opens the preview card. Renders an `<a>`. Given a `handle` it may sit outside the Root; until that Root has mounted it renders
 * the same element with nothing to open, so the element survives the Root mounting and unmounting.
 */
export declare function PreviewCardTrigger<Payload = unknown>(componentProps: PreviewCardTriggerProps<Payload>): React.ReactElement;
export declare namespace PreviewCardTrigger {
  var displayName: string;
}
export declare namespace PreviewCardTrigger {
  type Props<Payload = unknown> = PreviewCardTriggerProps<Payload>;
  type State = PreviewCardTriggerState;
}
export type PreviewCardPortalProps = PopupPortalProps;
/** Moves the card into the page's body (or `container`) while it is open. */
export declare function PreviewCardPortal(props: PreviewCardPortalProps): React.ReactNode;
export declare namespace PreviewCardPortal {
  var displayName: string;
}
export declare namespace PreviewCardPortal {
  type Props = PreviewCardPortalProps;
}
export type PreviewCardPositionerProps = PositionerProps;
export type PreviewCardPositionerState = PositionerState;
/** Places the card against the trigger. Renders a `<div>`. */
export declare function PreviewCardPositioner(props: PreviewCardPositionerProps): React.ReactElement;
export declare namespace PreviewCardPositioner {
  var displayName: string;
}
export declare namespace PreviewCardPositioner {
  type Props = PreviewCardPositionerProps;
  type State = PreviewCardPositionerState;
}
export interface PreviewCardPopupState {
  /** Whether the card is open. */
  open: boolean;
  /** The side of the trigger the card sits on (`data-side`). */
  side: AnchoredSideRequest;
  /** The card's alignment along that side (`data-align`). */
  align: AnchoredAlign;
  /** Why animations should be skipped now (`data-instant`: `delay`, `dismiss`...), or `undefined`. */
  instant: string | undefined;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: "starting" | "ending" | undefined;
}
/** The popup's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type PreviewCardPopupProps = PartProps<"div", PreviewCardPopupState>;
/** The card's content. Renders a `<div>`. */
export declare function PreviewCardPopup(componentProps: PreviewCardPopupProps): React.ReactElement;
export declare namespace PreviewCardPopup {
  var displayName: string;
}
export declare namespace PreviewCardPopup {
  type Props = PreviewCardPopupProps;
  type State = PreviewCardPopupState;
}
/** The arrow's props, shared by every popup family's arrow. */
export type PreviewCardArrowProps = ArrowProps;
export type PreviewCardArrowState = ArrowState;
/** An arrow pointing at the trigger. Renders a `<div>`. */
export declare function PreviewCardArrow(props: PreviewCardArrowProps): React.ReactElement | null;
export declare namespace PreviewCardArrow {
  var displayName: string;
}
export declare namespace PreviewCardArrow {
  type Props = PreviewCardArrowProps;
  type State = PreviewCardArrowState;
}
/** The backdrop's props, shared by every popup family's backdrop. */
export type PreviewCardBackdropProps = PopupBackdropProps;
export type PreviewCardBackdropState = PopupBackdropState;
/** An overlay displayed beneath the card. Renders a `<div>`. */
export declare function PreviewCardBackdrop(props: PreviewCardBackdropProps): React.ReactElement;
export declare namespace PreviewCardBackdrop {
  var displayName: string;
}
export declare namespace PreviewCardBackdrop {
  type Props = PreviewCardBackdropProps;
  type State = PreviewCardBackdropState;
}
export type PreviewCardViewportProps = PopupViewportProps;
export type PreviewCardViewportState = PopupViewportState;
/**
 * A viewport for content that animates when one card is opened by several triggers (`handle` and `payload`). Put it inside the popup,
 * around the content. Renders a `<div>`.
 */
export declare function PreviewCardViewport(props: PreviewCardViewportProps): React.ReactElement;
export declare namespace PreviewCardViewport {
  var displayName: string;
}
export declare namespace PreviewCardViewport {
  type Props = PreviewCardViewportProps;
  type State = PreviewCardViewportState;
}
//#endregion