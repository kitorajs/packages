import { RovingOrientation } from "../../core/roving/nav.js";
import { MenuChangeReason } from "../../core/open-change.js";
import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import "../dismiss-layer.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { ChangeEventDetails } from "../eventDetails.js";
import "../separator.js";
import { PayloadChildRenderFunction, PopupHandle } from "../popup/handle.js";
import { FinalFocusProp } from "../focus-props.js";
import { PopupChangeEventDetails, PopupRootActions } from "../popup/root.js";
import { ArrowProps, ArrowState } from "../popup/arrow.js";
import { PopupBackdropProps, PopupBackdropState } from "../popup/backdrop.js";
import { PopupViewportProps, PopupViewportState } from "../popup/viewport.js";
import { PopupPortalProps } from "../popup/portal.js";
import { PositionerProps, PositionerState } from "../popup/positioner.js";
import "../menubar/context.js";
import "../popup/hover.js";
import "./filter-context.js";
import * as React from "react";
//#region src/react/menu/menu.d.ts
/** Why a menu opened or closed: a press, a hover, a key, an item, a press outside and the rest. */
export type MenuChangeEventReason = MenuChangeReason;
/** What `onOpenChange` receives besides the open state: the reason, the event, and `cancel()`. */
export type MenuChangeEventDetails = PopupChangeEventDetails<MenuChangeReason>;
/** The details a menu builds for its own requests, before `setOpen` adds `preventUnmountOnClose`. */
type MenuRequestDetails = ChangeEventDetails<MenuChangeReason>;
/** The imperative actions of `actionsRef`: `unmount()` and `close()`. */
export type MenuRootActions = PopupRootActions;
/** Connects a `Menu.Root` with `Menu.Trigger`s that sit elsewhere in the tree, and opens it from code. Create it with `Menu.createHandle()`. */
export declare class MenuHandle<Payload = unknown> extends PopupHandle<Payload> {
  constructor();
}
/** Creates a handle to connect a `Menu.Root` with detached `Menu.Trigger`s. */
export declare function createMenuHandle<Payload = unknown>(): MenuHandle<Payload>;
export interface MenuRootProps<Payload = unknown> {
  /** Whether the menu is open (controlled). */
  open?: boolean | undefined;
  /** Whether it starts open (uncontrolled). @default false */
  defaultOpen?: boolean | undefined;
  /** Called when the open state is about to change; `details.cancel()` refuses it. */
  onOpenChange?: ((open: boolean, details: MenuChangeEventDetails) => void) | undefined;
  /** Called after the open or close animation finished. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** Disables the whole menu: the trigger does not open it. @default false */
  disabled?: boolean | undefined;
  /** `true` (default): the page scroll is locked and an invisible backdrop blocks the page while open. Ignored on a submenu. */
  modal?: boolean | undefined;
  /** Arrow keys wrap from the last item to the first. @default true */
  loopFocus?: boolean | undefined;
  /** The direction the items run in (arrow keys follow it). @default "vertical" */
  orientation?: RovingOrientation | undefined;
  /** The pointer highlights (and focuses) the item it moves over. @default true */
  highlightItemOnHover?: boolean | undefined;
  /** Escape in a submenu closes the parent menus too. @default false */
  closeParentOnEsc?: boolean | undefined;
  /** ID of the trigger the menu is attached to: with a controlled `open`, which of several triggers it opens from. */
  triggerId?: string | null | undefined;
  /** ID of the trigger the menu is attached to when it starts open (`defaultOpen`). */
  defaultTriggerId?: string | null | undefined;
  /** A ref to imperative actions: `close()`, and `unmount()` for a popup kept mounted with `details.preventUnmountOnClose()`. */
  actionsRef?: React.RefObject<MenuRootActions | null> | undefined;
  /** A handle that lets `Menu.Trigger`s outside this Root open it (`Menu.createHandle()`). */
  handle?: MenuHandle<Payload> | undefined;
  /** The content: nodes, or a function of the `payload` of the trigger the menu is attached to. */
  children?: React.ReactNode | PayloadChildRenderFunction<Payload>;
}
/** Groups all parts of the menu. Renders no element of its own. Inside a `Menubar` it is one menu of the bar. */
export declare function MenuRoot<Payload = unknown>(props: MenuRootProps<Payload>): React.ReactElement;
export declare namespace MenuRoot {
  var displayName: string;
}
export declare namespace MenuRoot {
  type Props<Payload = unknown> = MenuRootProps<Payload>;
  type Actions = MenuRootActions;
  type ChangeEventReason = MenuChangeEventReason;
  type ChangeEventDetails = MenuChangeEventDetails;
}
export interface MenuTriggerState {
  /** Whether the trigger is disabled. */
  disabled: boolean;
  /** Whether the menu is open. */
  open: boolean;
}
export interface MenuTriggerProps<Payload = unknown> extends PartProps<"button", MenuTriggerState> {
  /** A handle that associates this trigger with a `Menu.Root` elsewhere in the tree (`Menu.createHandle()`). */
  handle?: MenuHandle<Payload> | undefined;
  /** What the menu's content receives (`children` of the Root as a function) while it is attached to this trigger. */
  payload?: Payload | undefined;
  /** Disables the trigger. @default false */
  disabled?: boolean | undefined;
  /** Whether the rendered element is a native `<button>`; false adds `role="button"` and keyboard activation. @default true */
  nativeButton?: boolean | undefined;
  /** Open the menu when the pointer rests on the trigger, as well as on press. In a `Menubar`: while a menu of the bar is open. @default false */
  openOnHover?: boolean | undefined;
  /** How long the pointer must rest on the trigger before the menu opens, in ms. Needs `openOnHover`. @default 100 */
  delay?: number | undefined;
  /** How long after the pointer leaves before a hover-opened menu closes, in ms. Needs `openOnHover`. @default 0 */
  closeDelay?: number | undefined;
}
/**
 * A button that opens the menu. Renders a `<button>`. Given a `handle` it may sit outside the Root; until that Root has mounted it renders
 * the same element with nothing to open, so the element survives the Root mounting and unmounting.
 */
export declare function MenuTrigger<Payload = unknown>(componentProps: MenuTriggerProps<Payload>): React.ReactElement;
export declare namespace MenuTrigger {
  var displayName: string;
}
export declare namespace MenuTrigger {
  type Props<Payload = unknown> = MenuTriggerProps<Payload>;
  type State = MenuTriggerState;
}
export type MenuPortalProps = PopupPortalProps;
/** Moves the menu into the page's body (or `container`) while it is open. */
export declare function MenuPortal(props: MenuPortalProps): React.ReactNode;
export declare namespace MenuPortal {
  var displayName: string;
}
export declare namespace MenuPortal {
  type Props = MenuPortalProps;
}
export interface MenuPositionerState extends PositionerState {
  /** Whether the menu is a submenu of another menu. */
  nested: boolean;
}
export type MenuPositionerProps = PositionerProps;
/**
 * Places the menu: below its trigger (`side="bottom"`), a submenu beside its item (`inline-end`, `start`), a context
 * menu at the pointer. Renders a `<div>`.
 */
export declare function MenuPositioner(componentProps: MenuPositionerProps): React.ReactElement;
export declare namespace MenuPositioner {
  var displayName: string;
}
export declare namespace MenuPositioner {
  type Props = MenuPositionerProps;
  type State = MenuPositionerState;
}
export interface MenuPopupState {
  /** Whether the menu is open. */
  open: boolean;
  /** The side of the anchor the popup is on. */
  side: AnchoredSideRequest;
  /** The popup's alignment along the anchor's edge. */
  align: AnchoredAlign;
  /** Whether the menu is a submenu of another menu. */
  nested: boolean;
  /** Why animations should be skipped now (`data-instant`: `click`, `dismiss`...), or `undefined`. */
  instant: string | undefined;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface MenuPopupProps extends PartProps<"div", MenuPopupState> {
  /** Where focus goes on close: `true` (default: the trigger), `false`, an element ref, or a function. */
  finalFocus?: FinalFocusProp | undefined;
}
/** The menu: a `<div role="menu">` that holds the items and moves the highlight between them. */
export declare function MenuPopup(componentProps: MenuPopupProps): React.ReactElement;
export declare namespace MenuPopup {
  var displayName: string;
}
export declare namespace MenuPopup {
  type Props = MenuPopupProps;
  type State = MenuPopupState;
}
/** The arrow's props: the shared popup arrow props. */
export type MenuArrowProps = ArrowProps;
export type MenuArrowState = ArrowState;
/** An arrow pointing at the trigger (or, in a context menu, at the point the menu opened at). Renders a `<div>`. */
export declare function MenuArrow(props: MenuArrowProps): React.ReactElement | null;
export declare namespace MenuArrow {
  var displayName: string;
}
export declare namespace MenuArrow {
  type Props = MenuArrowProps;
  type State = MenuArrowState;
}
/** The backdrop's props: the shared popup backdrop props. */
export type MenuBackdropProps = PopupBackdropProps;
export type MenuBackdropState = PopupBackdropState;
/** An overlay displayed beneath the menu popup. Renders a `<div>`. */
export declare function MenuBackdrop(props: MenuBackdropProps): React.ReactElement;
export declare namespace MenuBackdrop {
  var displayName: string;
}
export declare namespace MenuBackdrop {
  type Props = MenuBackdropProps;
  type State = MenuBackdropState;
}
export type MenuViewportProps = PopupViewportProps;
export type MenuViewportState = PopupViewportState;
/**
 * A viewport for content that animates when one menu is opened by several triggers (`handle` and `payload`). Put it inside the popup, around
 * the items. Renders a `<div>`.
 */
export declare function MenuViewport(props: MenuViewportProps): React.ReactElement;
export declare namespace MenuViewport {
  var displayName: string;
}
export declare namespace MenuViewport {
  type Props = MenuViewportProps;
  type State = MenuViewportState;
}
export interface MenuItemState {
  /** Whether the item is disabled. */
  disabled: boolean;
  /** Whether the item is highlighted (by the keyboard or the pointer). */
  highlighted: boolean;
}
export interface MenuItemProps extends PartProps<"div", MenuItemState> {
  /** The text typeahead matches. Default: the item's text content. */
  label?: string | undefined;
  /** Whether the item ignores user interaction. @default false */
  disabled?: boolean | undefined;
  /** Whether a disabled item stays a stop of the menu's keys, typeahead and pointer highlight (Base UI's behaviour); `false` steps over it. @default true */
  focusableWhenDisabled?: boolean | undefined;
  /** Close the menu when the item is activated. @default true */
  closeOnClick?: boolean | undefined;
  /** Whether the rendered element is a native `<button>`. @default false */
  nativeButton?: boolean | undefined;
}
/** An action in the menu. Renders a `<div role="menuitem">`. */
export declare function MenuItem(componentProps: MenuItemProps): React.ReactElement;
export declare namespace MenuItem {
  var displayName: string;
}
export declare namespace MenuItem {
  type Props = MenuItemProps;
  type State = MenuItemState;
}
export interface MenuLinkItemState {
  /** Whether the link is highlighted (by the keyboard or the pointer). */
  highlighted: boolean;
}
export interface MenuLinkItemProps extends PartProps<"a", MenuLinkItemState> {
  /** The text typeahead matches. Default: the item's text content. */
  label?: string | undefined;
  /** Close the menu when the link is activated. @default false */
  closeOnClick?: boolean | undefined;
}
/** A link in the menu: navigates to a page or a section. Renders an `<a role="menuitem">` that takes the highlight, typeahead and keys of an item. */
export declare function MenuLinkItem(componentProps: MenuLinkItemProps): React.ReactElement;
export declare namespace MenuLinkItem {
  var displayName: string;
}
export declare namespace MenuLinkItem {
  type Props = MenuLinkItemProps;
  type State = MenuLinkItemState;
}
export interface MenuCheckboxItemState extends MenuItemState {
  /** Whether the item is ticked. */
  checked: boolean;
}
export interface MenuCheckboxItemProps extends PartProps<"div", MenuCheckboxItemState> {
  /** The text typeahead matches. Default: the item's text content. */
  label?: string | undefined;
  /** Whether the item ignores user interaction. @default false */
  disabled?: boolean | undefined;
  /** Whether a disabled item stays a stop of the menu's keys, typeahead and pointer highlight (Base UI's behaviour); `false` steps over it. @default true */
  focusableWhenDisabled?: boolean | undefined;
  /** Whether the item is ticked (controlled). */
  checked?: boolean | undefined;
  /** Whether it starts ticked (uncontrolled). @default false */
  defaultChecked?: boolean | undefined;
  /** Called before the item toggles; `details.cancel()` refuses it. */
  onCheckedChange?: ((checked: boolean, details: MenuRequestDetails) => void) | undefined;
  /** Close the menu when the item is toggled. @default false */
  closeOnClick?: boolean | undefined;
  /** Whether the rendered element is a native `<button>`. @default false */
  nativeButton?: boolean | undefined;
}
/** A checkbox in the menu. Renders a `<div role="menuitemcheckbox">`. */
export declare function MenuCheckboxItem(componentProps: MenuCheckboxItemProps): React.ReactElement;
export declare namespace MenuCheckboxItem {
  var displayName: string;
}
export declare namespace MenuCheckboxItem {
  type Props = MenuCheckboxItemProps;
  type State = MenuCheckboxItemState;
}
export interface MenuItemIndicatorState extends MenuCheckboxItemState {
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface MenuItemIndicatorProps extends PartProps<"span", MenuItemIndicatorState> {
  /** Keep the indicator in the DOM while the item is not ticked. @default false */
  keepMounted?: boolean | undefined;
}
/** Shows whether its checkbox item is ticked. Renders a `<span>` while ticked. */
export declare function MenuCheckboxItemIndicator(componentProps: MenuItemIndicatorProps): React.ReactElement | null;
export declare namespace MenuCheckboxItemIndicator {
  var displayName: string;
}
export declare namespace MenuCheckboxItemIndicator {
  type Props = MenuItemIndicatorProps;
  type State = MenuItemIndicatorState;
}
export interface MenuRadioGroupState {
  /** Whether the whole group is disabled. */
  disabled: boolean;
}
export interface MenuRadioGroupProps extends PartProps<"div", MenuRadioGroupState> {
  /** The picked value (controlled). */
  value?: unknown;
  /** The value picked at first (uncontrolled). */
  defaultValue?: unknown;
  /** Called before the value changes; `details.cancel()` refuses it. */
  onValueChange?: ((value: any, details: MenuRequestDetails) => void) | undefined;
  /** Disables every radio item in the group. @default false */
  disabled?: boolean | undefined;
}
/** Groups radio items: one of them is picked. Renders a `<div role="group">`. */
export declare function MenuRadioGroup(componentProps: MenuRadioGroupProps): React.ReactElement;
export declare namespace MenuRadioGroup {
  var displayName: string;
}
export declare namespace MenuRadioGroup {
  type Props = MenuRadioGroupProps;
  type State = MenuRadioGroupState;
}
export type MenuRadioItemState = MenuCheckboxItemState;
export interface MenuRadioItemProps extends PartProps<"div", MenuRadioItemState> {
  /** The value this item picks. */
  value: unknown;
  /** The text typeahead matches. Default: the item's text content. */
  label?: string | undefined;
  /** Whether the item ignores user interaction; a disabled group disables it too. @default false */
  disabled?: boolean | undefined;
  /** Whether a disabled item stays a stop of the menu's keys, typeahead and pointer highlight (Base UI's behaviour); `false` steps over it. @default true */
  focusableWhenDisabled?: boolean | undefined;
  /** Close the menu when the item is picked. @default false */
  closeOnClick?: boolean | undefined;
  /** Whether the rendered element is a native `<button>`. @default false */
  nativeButton?: boolean | undefined;
}
/** One choice of a radio group in the menu. Renders a `<div role="menuitemradio">`. */
export declare function MenuRadioItem(componentProps: MenuRadioItemProps): React.ReactElement;
export declare namespace MenuRadioItem {
  var displayName: string;
}
export declare namespace MenuRadioItem {
  type Props = MenuRadioItemProps;
  type State = MenuRadioItemState;
}
/** Shows whether its radio item is picked. Renders a `<span>` while picked. */
export declare function MenuRadioItemIndicator(componentProps: MenuItemIndicatorProps): React.ReactElement | null;
export declare namespace MenuRadioItemIndicator {
  var displayName: string;
}
export declare namespace MenuRadioItemIndicator {
  type Props = MenuItemIndicatorProps;
  type State = MenuItemIndicatorState;
}
/** The group's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface MenuGroupProps extends PartProps<"div", Record<string, never>> {}
/** Groups related items; its `GroupLabel` names it. Renders a `<div role="group">`. */
export declare function MenuGroup(componentProps: MenuGroupProps): React.ReactElement;
export declare namespace MenuGroup {
  var displayName: string;
}
export declare namespace MenuGroup {
  type Props = MenuGroupProps;
}
/** The group label's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface MenuGroupLabelProps extends PartProps<"div", Record<string, never>> {}
/** The label of a `Group`. Renders a `<div>`. */
export declare function MenuGroupLabel(componentProps: MenuGroupLabelProps): React.ReactElement;
export declare namespace MenuGroupLabel {
  var displayName: string;
}
export declare namespace MenuGroupLabel {
  type Props = MenuGroupLabelProps;
}
export type MenuSubmenuRootProps = Omit<MenuRootProps, "modal">;
/** A submenu: groups its `SubmenuTrigger` (an item of this menu) and its own popup. Renders no element of its own. */
export declare function MenuSubmenuRoot(props: MenuSubmenuRootProps): React.ReactElement;
export declare namespace MenuSubmenuRoot {
  var displayName: string;
}
export declare namespace MenuSubmenuRoot {
  type Props = MenuSubmenuRootProps;
}
export interface MenuSubmenuTriggerState extends MenuItemState {
  /** Whether the submenu is open. */
  open: boolean;
}
export interface MenuSubmenuTriggerProps extends PartProps<"div", MenuSubmenuTriggerState> {
  /** The text typeahead matches. Default: the item's text content. */
  label?: string | undefined;
  /** Whether the item ignores user interaction; a disabled `Menu.SubmenuRoot` disables it too. @default false */
  disabled?: boolean | undefined;
  /** Whether a disabled item stays a stop of the menu's keys, typeahead and pointer highlight (Base UI's behaviour); `false` steps over it. @default true */
  focusableWhenDisabled?: boolean | undefined;
  /** Open the submenu when the pointer rests on the item. @default true */
  openOnHover?: boolean | undefined;
  /** How long the pointer rests before it opens, in ms. @default 100 */
  delay?: number | undefined;
  /** How long after the pointer leaves before it closes, in ms. @default 0 */
  closeDelay?: number | undefined;
  /** Whether the rendered element is a native `<button>`. @default false */
  nativeButton?: boolean | undefined;
}
/** The item that opens a submenu. Renders a `<div role="menuitem" aria-haspopup="menu">`. */
export declare function MenuSubmenuTrigger(componentProps: MenuSubmenuTriggerProps): React.ReactElement;
export declare namespace MenuSubmenuTrigger {
  var displayName: string;
}
export declare namespace MenuSubmenuTrigger {
  type Props = MenuSubmenuTriggerProps;
  type State = MenuSubmenuTriggerState;
}
//#endregion
export {};