import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import { PortalContainerOption } from "../../dom/portal-container.js";
import { PartProps } from "../componentProps.js";
import { PositionerOptions } from "../popup/positioner.js";
import { ToastObject } from "./types.js";
import * as React from "react";
//#region src/react/toast/anchored.d.ts
export interface ToastPortalProps extends Omit<React.HTMLAttributes<HTMLDivElement>, "children" | "className" | "style"> {
  /** The positioner and toast to move. */
  children?: React.ReactNode;
  /** Render into this element instead of `document.body`. */
  container?: PortalContainerOption | undefined;
  /**
   * The element the toast points at, when the portal is not given a `Positioner toast={toast}` as a child to read it from: the toast goes
   * into the scope (`PortalHost`) that contains it, not the one the manager component happens to be rendered in.
   */
  anchor?: Element | null | undefined;
  /** A class for the node the portal creates. */
  className?: string | undefined;
  [attribute: `data-${string}`]: string | undefined;
}
/** A portal element that moves the viewport (or an anchored toast) to a different part of the DOM; appended to `<body>` by default, or to the scope that contains the anchor. */
export declare function ToastPortal(props: ToastPortalProps): React.ReactElement;
export declare namespace ToastPortal {
  var displayName: string;
}
export declare namespace ToastPortal {
  type Props = ToastPortalProps;
}
export interface ToastPositionerState {
  /** The side of the anchor the component is placed on. */
  side: AnchoredSideRequest;
  /** The alignment of the component relative to the anchor. */
  align: AnchoredAlign;
  /** Whether the anchor element is hidden. */
  anchorHidden: boolean;
}
export interface ToastPositionerProps extends PartProps<"div", ToastPositionerState>, Omit<PositionerOptions, "anchor"> {
  /** An element to position the toast against. Defaults to the toast's `positionerProps.anchor`. */
  anchor?: Element | null | undefined;
  /** The toast object associated with the positioner. */
  toast: ToastObject;
}
/** Positions the toast against the anchor. Renders a `<div>`. */
export declare function ToastPositioner(componentProps: ToastPositionerProps): React.ReactElement;
export declare namespace ToastPositioner {
  var displayName: string;
}
export declare namespace ToastPositioner {
  type State = ToastPositionerState;
  type Props = ToastPositionerProps;
}
export interface ToastArrowState {
  /** Which side of the anchor the toast is placed on. */
  side: AnchoredSideRequest;
  /** How the toast is aligned relative to the specified side. */
  align: AnchoredAlign;
  /** Whether the arrow cannot point at the anchor's center (the toast was shifted away from it). */
  uncentered: boolean;
}
/** The arrow's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ToastArrowProps extends PartProps<"div", ToastArrowState> {}
/** Displays an element positioned against the toast anchor. Renders a `<div>`. */
export declare function ToastArrow(componentProps: ToastArrowProps): React.ReactElement;
export declare namespace ToastArrow {
  var displayName: string;
}
export declare namespace ToastArrow {
  type State = ToastArrowState;
  type Props = ToastArrowProps;
}
//#endregion