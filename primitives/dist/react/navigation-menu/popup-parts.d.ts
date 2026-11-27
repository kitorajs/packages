import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { ArrowProps, ArrowState } from "../popup/arrow.js";
import { PopupBackdropProps, PopupBackdropState } from "../popup/backdrop.js";
import { PopupPortalProps } from "../popup/portal.js";
import { PositionerProps, PositionerState } from "../popup/positioner.js";
import * as React from "react";
//#region src/react/navigation-menu/popup-parts.d.ts
export type NavigationMenuPortalProps = PopupPortalProps;
/** Moves the popup into the page's body (or `container`) while a panel is open, or always with `keepMounted`. Renders a `<div>`. */
export declare function NavigationMenuPortal(props: NavigationMenuPortalProps): React.ReactNode;
export declare namespace NavigationMenuPortal {
  var displayName: string;
}
export declare namespace NavigationMenuPortal {
  type Props = NavigationMenuPortalProps;
}
export type NavigationMenuPositionerProps = PositionerProps;
export type NavigationMenuPositionerState = PositionerState;
/** Positions the navigation menu against the currently active trigger. Renders a `<div>`. */
export declare function NavigationMenuPositioner(props: NavigationMenuPositionerProps): React.ReactElement;
export declare namespace NavigationMenuPositioner {
  var displayName: string;
}
export declare namespace NavigationMenuPositioner {
  type Props = NavigationMenuPositionerProps;
  type State = NavigationMenuPositionerState;
}
export interface NavigationMenuPopupState {
  /** Whether the menu is open. */
  open: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
  /** The side of the anchor the popup sits on (`data-side`). */
  side: AnchoredSideRequest;
  /** The popup's alignment along that side (`data-align`). */
  align: AnchoredAlign;
  /** Whether the anchor is scrolled out of view (`data-anchor-hidden`). */
  anchorHidden: boolean;
}
/** The popup's props: a `<nav>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface NavigationMenuPopupProps extends PartProps<"nav", NavigationMenuPopupState> {}
/** A container for the navigation menu contents. Renders a `<nav>`. */
export declare function NavigationMenuPopup(componentProps: NavigationMenuPopupProps): React.ReactElement;
export declare namespace NavigationMenuPopup {
  var displayName: string;
}
export declare namespace NavigationMenuPopup {
  type Props = NavigationMenuPopupProps;
  type State = NavigationMenuPopupState;
}
/** The viewport's state; it has none. */
export interface NavigationMenuViewportState {}
/** The viewport's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface NavigationMenuViewportProps extends PartProps<"div", NavigationMenuViewportState> {}
/**
 * The clipping viewport of the navigation menu's current content: the contents of the items render into it. Put it in the `Popup`; without a
 * `Positioner` around it it sits where you place it (under the list), and the popup's own presence, hover and size move onto it. Renders a `<div>`.
 */
export declare function NavigationMenuViewport(componentProps: NavigationMenuViewportProps): React.ReactElement;
export declare namespace NavigationMenuViewport {
  var displayName: string;
}
export declare namespace NavigationMenuViewport {
  type Props = NavigationMenuViewportProps;
  type State = NavigationMenuViewportState;
}
/** The backdrop's props, shared by every popup family's backdrop. */
export type NavigationMenuBackdropProps = PopupBackdropProps;
export type NavigationMenuBackdropState = PopupBackdropState;
/** A backdrop for the navigation menu popup. Renders a `<div>`. */
export declare function NavigationMenuBackdrop(props: NavigationMenuBackdropProps): React.ReactElement;
export declare namespace NavigationMenuBackdrop {
  var displayName: string;
}
export declare namespace NavigationMenuBackdrop {
  type Props = NavigationMenuBackdropProps;
  type State = NavigationMenuBackdropState;
}
/** The arrow's props, shared by every popup family's arrow. */
export type NavigationMenuArrowProps = ArrowProps;
export type NavigationMenuArrowState = ArrowState;
/** Displays an element pointing toward the navigation menu's current anchor. Renders a `<div>`. */
export declare function NavigationMenuArrow(props: NavigationMenuArrowProps): React.ReactElement | null;
export declare namespace NavigationMenuArrow {
  var displayName: string;
}
export declare namespace NavigationMenuArrow {
  type Props = NavigationMenuArrowProps;
  type State = NavigationMenuArrowState;
}
//#endregion