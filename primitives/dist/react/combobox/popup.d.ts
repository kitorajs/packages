import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { FinalFocusProp, InitialFocusProp } from "../focus-props.js";
import { ArrowProps, ArrowState } from "../popup/arrow.js";
import { PopupBackdropProps, PopupBackdropState } from "../popup/backdrop.js";
import { PopupPortalProps } from "../popup/portal.js";
import { PositionerProps, PositionerState } from "../popup/positioner.js";
import * as React from "react";
//#region src/react/combobox/popup.d.ts
export type ComboboxPortalProps = PopupPortalProps;
/** Moves the combobox popup into the page's body (or `container`) while it is open. */
export declare function ComboboxPortal(props: ComboboxPortalProps): React.ReactNode;
export declare namespace ComboboxPortal {
  var displayName: string;
}
export declare namespace ComboboxPortal {
  type Props = ComboboxPortalProps;
}
/** The backdrop's props: the shared popup backdrop props. */
export type ComboboxBackdropProps = PopupBackdropProps;
export type ComboboxBackdropState = PopupBackdropState;
/** An overlay displayed beneath the combobox popup. Renders a `<div>`. */
export declare function ComboboxBackdrop(props: ComboboxBackdropProps): React.ReactElement;
export declare namespace ComboboxBackdrop {
  var displayName: string;
}
export declare namespace ComboboxBackdrop {
  type Props = ComboboxBackdropProps;
  type State = ComboboxBackdropState;
}
export interface ComboboxPositionerState extends PositionerState {
  /** Whether the list has no items to show. */
  empty: boolean;
}
export type ComboboxPositionerProps = Omit<PositionerProps, "className" | "style" | "render" | "ref" | "side" | "lazyFlip"> & Omit<PartProps<"div", ComboboxPositionerState>, keyof PositionerProps> & {
  /** Which side of the anchor the popup sits on; `inline-start` / `inline-end` follow the text direction. @default "bottom" */
  side?: AnchoredSideRequest | undefined;
  /**
   * Flip lazily: once the popup is placed, the side it settled on is the side it starts from, so it flips back only when that side no
   * longer fits (a list that filters while open). On by default for the combobox, as in Base UI. @default true
   */
  lazyFlip?: boolean | undefined;
  /** CSS class applied to the element, or a function that returns a class based on the positioner's state. */
  className?: PartProps<"div", ComboboxPositionerState>["className"];
  /** Style applied to the element, or a function that returns a style based on the positioner's state. */
  style?: PartProps<"div", ComboboxPositionerState>["style"];
  /** Replace the element with a different tag, or compose it with another component: an element or a function returning one. */
  render?: PartProps<"div", ComboboxPositionerState>["render"];
  /** A ref to the positioner element. */
  ref?: React.Ref<HTMLDivElement> | undefined;
};
/** Positions the combobox popup against the input (or its group, or the trigger). Renders a `<div>`. */
export declare function ComboboxPositioner(componentProps: ComboboxPositionerProps): React.ReactElement;
export declare namespace ComboboxPositioner {
  var displayName: string;
}
export declare namespace ComboboxPositioner {
  type Props = ComboboxPositionerProps;
  type State = ComboboxPositionerState;
}
export interface ComboboxPopupState {
  /** Whether the popup is open. */
  open: boolean;
  /** The side of the anchor the popup is on. */
  side: AnchoredSideRequest;
  /** The popup's alignment along the anchor's edge. */
  align: AnchoredAlign;
  /** Whether the anchor is clipped away entirely (`data-anchor-hidden`). */
  anchorHidden: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
  /** Whether the list has no items to show. */
  empty: boolean;
}
export interface ComboboxPopupProps extends PartProps<"div", ComboboxPopupState> {
  /** Where focus goes on open when the input is in the popup: `true` (default: the input), `false`, an element ref, or a function. Ignored while the input is beside the popup (it keeps focus). */
  initialFocus?: InitialFocusProp | undefined;
  /** Where focus goes on close when the input is in the popup: `true` (default: the trigger), `false`, an element ref, or a function. */
  finalFocus?: FinalFocusProp | undefined;
}
/** A container for the list (and, in a search popup, the input). Renders a `<div>`. */
export declare function ComboboxPopup(componentProps: ComboboxPopupProps): React.ReactElement;
export declare namespace ComboboxPopup {
  var displayName: string;
}
export declare namespace ComboboxPopup {
  type Props = ComboboxPopupProps;
  type State = ComboboxPopupState;
}
/** The arrow's props: the shared popup arrow props. */
export type ComboboxArrowProps = ArrowProps;
export type ComboboxArrowState = ArrowState;
/** Displays an element positioned against the combobox popup anchor. Renders a `<div>`. */
export declare function ComboboxArrow(props: ComboboxArrowProps): React.ReactElement | null;
export declare namespace ComboboxArrow {
  var displayName: string;
}
export declare namespace ComboboxArrow {
  type Props = ComboboxArrowProps;
  type State = ComboboxArrowState;
}
export interface ComboboxListState {
  /** Whether the list has no items to show. */
  empty: boolean;
}
export interface ComboboxListProps extends Omit<PartProps<"div", ComboboxListState>, "children"> {
  /** The items, or a function of an item and its index that renders one (a closed template over the root's filtered `items`). */
  children?: React.ReactNode | ((item: any, index: number) => React.ReactNode);
}
/** The list of items: the `role="listbox"` the input controls. Renders a `<div>`. */
export declare function ComboboxList(componentProps: ComboboxListProps): React.ReactElement;
export declare namespace ComboboxList {
  var displayName: string;
}
export declare namespace ComboboxList {
  type State = ComboboxListState;
  type Props = ComboboxListProps;
}
/** The status message's state: empty. */
export type ComboboxStatusState = Record<string, never>;
/** The status message's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxStatusProps = PartProps<"div", ComboboxStatusState>;
/** A status message a screen reader announces politely (a count, "Loading…"). Renders a `<div role="status">` that is always in the document. */
export declare function ComboboxStatus(componentProps: ComboboxStatusProps): React.ReactElement;
export declare namespace ComboboxStatus {
  var displayName: string;
}
export declare namespace ComboboxStatus {
  type State = ComboboxStatusState;
  type Props = ComboboxStatusProps;
}
/** The empty message's state: empty. */
export type ComboboxEmptyState = Record<string, never>;
/** The empty message's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxEmptyProps = PartProps<"div", ComboboxEmptyState>;
/** Shows its children only while the list has no items. Renders a `<div role="status">` that is always in the document, so the text is announced when it appears. */
export declare function ComboboxEmpty(componentProps: ComboboxEmptyProps): React.ReactElement;
export declare namespace ComboboxEmpty {
  var displayName: string;
}
export declare namespace ComboboxEmpty {
  type State = ComboboxEmptyState;
  type Props = ComboboxEmptyProps;
}
//#endregion