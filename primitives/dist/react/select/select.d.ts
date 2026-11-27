import { AnchoredAlign, AnchoredSideRequest } from "../../core/placement-geometry.js";
import { ListboxItems } from "../../core/listbox.js";
import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { SeparatorProps, SeparatorState } from "../separator.js";
import { FinalFocusProp } from "../focus-props.js";
import { PopupChangeEventDetails, PopupRootActions } from "../popup/root.js";
import { ArrowProps, ArrowState } from "../popup/arrow.js";
import { PopupBackdropProps, PopupBackdropState } from "../popup/backdrop.js";
import { PopupPortalProps } from "../popup/portal.js";
import { PositionerProps, PositionerState } from "../popup/positioner.js";
import { ListHighlightReason } from "../useListboxHighlight.js";
import { SelectChangeReason } from "./reasons.js";
import * as React from "react";
//#region src/react/select/select.d.ts
/** Why a select's value or open state changed. */
export type SelectRootChangeEventReason = SelectChangeReason;
/** What `onOpenChange` and `onValueChange` get: the reason, the event, `cancel()`. */
export type SelectRootChangeEventDetails = PopupChangeEventDetails<SelectChangeReason>;
/** `actionsRef`: `unmount()` (a select given one stays mounted after it closes until `unmount()` is called) and `close()`. */
export type SelectRootActions = PopupRootActions;
type SelectValueType<Value, Multiple extends boolean | undefined> = Multiple extends true ? Value[] : Value;
/** Why the highlight moved: the keyboard, the pointer, or the code (`none`: the popup opening on the selected item). */
export type SelectHighlightEventReason = ListHighlightReason;
/** What `onItemHighlighted` gets besides the item (the Combobox's shape): the reason, the event behind it (a synthetic one) and the item's index (-1: none). */
export interface SelectHighlightEventDetails {
  readonly reason: SelectHighlightEventReason;
  readonly event: Event;
  readonly index: number;
}
export interface SelectRootProps<Value, Multiple extends boolean | undefined = false> {
  /** The select's parts: `Select.Trigger`, `Select.Portal` and the rest. */
  children?: React.ReactNode;
  /** A ref to the hidden input element. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** Identifies the field when a form is submitted. */
  name?: string | undefined;
  /** Identifies the form that owns the hidden input; useful when the select is rendered outside the form. */
  form?: string | undefined;
  /** A hint to the browser for autofill (the `autocomplete` attribute). */
  autoComplete?: string | undefined;
  /** The id of the select (its trigger). */
  id?: string | undefined;
  /** Whether the user must choose a value before submitting a form. @default false */
  required?: boolean | undefined;
  /** Whether the user should be unable to choose a different option from the popup. @default false */
  readOnly?: boolean | undefined;
  /** Whether the component should ignore user interaction. @default false */
  disabled?: boolean | undefined;
  /** Whether multiple items can be selected. @default false */
  multiple?: Multiple | undefined;
  /** Whether moving the pointer over items highlights them. Off, CSS `:hover` and the keyboard highlight (`data-highlighted`) can differ. @default true */
  highlightItemOnHover?: boolean | undefined;
  /**
   * Kitora extension (the Combobox's pattern, which Base UI's Select lacks): the items are virtualized by you, so only a window of them is mounted. Give
   * `items` (every item, in list order) and each `Select.Item` its `index` into them; the keys, typeahead and the highlight then work over all of `items`, and
   * `onItemHighlighted` says which index to scroll into view (the item takes focus once it mounts). Keep the highlighted item mounted while it is scrolled
   * away, or its focus is lost. The popup cannot be laid over the trigger then (`alignItemWithTrigger` needs the chosen item measured). @default false
   */
  virtualized?: boolean | undefined;
  /** Called when an item is highlighted or unhighlighted (`undefined` for none) with why and its index: a virtualized list scrolls to it here. */
  onItemHighlighted?: ((itemValue: Value | undefined, eventDetails: SelectHighlightEventDetails) => void) | undefined;
  /** Whether the popup is initially open (uncontrolled). @default false */
  defaultOpen?: boolean | undefined;
  /** Called when the popup opens or closes, with why. */
  onOpenChange?: ((open: boolean, eventDetails: SelectRootChangeEventDetails) => void) | undefined;
  /** Called after any animations complete when the popup opens or closes. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** Whether the popup is open (controlled). */
  open?: boolean | undefined;
  /** `true`: the page is blocked and its scroll locked while the popup is open. @default true */
  modal?: boolean | undefined;
  /** Imperative actions: `unmount()` (the select then stays mounted after closing until it is called) and `close()`. */
  actionsRef?: React.RefObject<SelectRootActions | null> | undefined;
  /**
   * The data the options are rendered from, so `Select.Value` shows the label of the selected item instead of its raw value: a record from value to
   * label, an array of `{ label, value }`, or an array of groups of those.
   */
  items?: ListboxItems<any, React.ReactNode> | undefined;
  /** For object values: the text the trigger shows. A `{ value, label }` object needs none. */
  itemToStringLabel?: ((itemValue: Value) => string) | undefined;
  /** For object values: the text a form submits. A `{ value, label }` object needs none. */
  itemToStringValue?: ((itemValue: Value) => string) | undefined;
  /** For object values that are not the same reference: whether an item's value is the selected one. The default compares with `Object.is`. @default `defaultItemEquality` */
  isItemEqualToValue?: ((itemValue: Value, value: Value) => boolean) | undefined;
  /** The value at first (uncontrolled). @default null */
  defaultValue?: SelectValueType<Value, Multiple> | null | undefined;
  /** The value (controlled). */
  value?: SelectValueType<Value, Multiple> | null | undefined;
  /** Called when the value changes, with why; `details.cancel()` refuses the change. */
  onValueChange?: ((value: SelectValueType<Value, Multiple> | (Multiple extends true ? never : null), eventDetails: SelectRootChangeEventDetails) => void) | undefined;
}
/** The root's state: empty, since the root renders no element of its own. */
export interface SelectRootState {}
/** Groups all parts of the select. Doesn't render its own HTML element (a hidden input beside its children submits the value). */
export declare function SelectRoot<Value, Multiple extends boolean | undefined = false>(props: SelectRootProps<Value, Multiple>): React.ReactElement;
export declare namespace SelectRoot {
  var displayName: string;
}
export declare namespace SelectRoot {
  type Props<Value, Multiple extends boolean | undefined = false> = SelectRootProps<Value, Multiple>;
  type State = SelectRootState;
  type Actions = SelectRootActions;
  type ChangeEventReason = SelectRootChangeEventReason;
  type ChangeEventDetails = SelectRootChangeEventDetails;
}
export interface SelectLabelState {
  /** Whether the field is valid; `null` until it has been validated. */
  valid: boolean | null;
  /** Whether the field has been focused and left (blurred) at least once. */
  touched: boolean;
  /** Whether the value differs from the field's initial value. */
  dirty: boolean;
  /** Whether a value is chosen. */
  filled: boolean;
  /** Whether focus is on the select's trigger. */
  focused: boolean;
  /** Whether the select is disabled. */
  disabled: boolean;
}
/** The label's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type SelectLabelProps = PartProps<"div", SelectLabelState>;
/** An accessible label that is automatically associated with the select trigger. Renders a `<div>`. */
export declare function SelectLabel(props: SelectLabelProps): React.ReactElement;
export declare namespace SelectLabel {
  var displayName: string;
}
export declare namespace SelectLabel {
  type State = SelectLabelState;
  type Props = SelectLabelProps;
}
export interface SelectTriggerState {
  /** Whether the field is valid; `null` until it has been validated. */
  valid: boolean | null;
  /** Whether the field has been focused and left (blurred) at least once. */
  touched: boolean;
  /** Whether the value differs from the field's initial value. */
  dirty: boolean;
  /** Whether a value is chosen. */
  filled: boolean;
  /** Whether focus is on the trigger. */
  focused: boolean;
  /** Whether the popup is open. */
  open: boolean;
  /** Whether the select is disabled (by the root, the field or the trigger's own prop). */
  disabled: boolean;
  /** Whether the select is read-only. */
  readOnly: boolean;
  /** Whether a value must be chosen before the form submits. */
  required: boolean;
  /** The selected value (an array when `multiple`), or `null`. */
  value: unknown;
  /** Whether nothing is chosen (the placeholder shows). */
  placeholder: boolean;
}
export interface SelectTriggerProps extends PartProps<"button", SelectTriggerState> {
  /** Whether the rendered element is a native `<button>`. @default true */
  nativeButton?: boolean | undefined;
  /** Whether the trigger ignores user interaction; the root's and the field's `disabled` disable it too. @default false */
  disabled?: boolean | undefined;
}
/** A button that opens the select popup. Renders a `<button role="combobox">`. */
export declare function SelectTrigger(componentProps: SelectTriggerProps): React.ReactElement;
export declare namespace SelectTrigger {
  var displayName: string;
}
export declare namespace SelectTrigger {
  type State = SelectTriggerState;
  type Props = SelectTriggerProps;
}
export interface SelectValueState {
  /** The selected value. */
  value: unknown;
  /** Whether nothing is chosen. */
  placeholder: boolean;
}
export interface SelectValueProps extends Omit<PartProps<"span", SelectValueState>, "children"> {
  /** What to show: a node, or a function of the value. Default: the selected item's label (read from `items`). */
  children?: React.ReactNode | ((value: any) => React.ReactNode);
  /** What to show while nothing is chosen. */
  placeholder?: React.ReactNode | undefined;
}
/** A text label of the currently selected item. Renders a `<span>`. */
export declare function SelectValue(componentProps: SelectValueProps): React.ReactElement;
export declare namespace SelectValue {
  var displayName: string;
}
export declare namespace SelectValue {
  type State = SelectValueState;
  type Props = SelectValueProps;
}
export interface SelectIconState {
  /** Whether the popup is open. */
  open: boolean;
}
/** The icon's props: a `<span>`'s own props plus `render` and a state-aware `className` / `style`. */
export type SelectIconProps = PartProps<"span", SelectIconState>;
/** An icon that indicates that the trigger button opens a select popup. Renders a `<span>`. */
export declare function SelectIcon(componentProps: SelectIconProps): React.ReactElement;
export declare namespace SelectIcon {
  var displayName: string;
}
export declare namespace SelectIcon {
  type State = SelectIconState;
  type Props = SelectIconProps;
}
export type SelectPortalProps = PopupPortalProps;
/** Moves the select popup into the page's body (or `container`) while it is open. */
export declare function SelectPortal(props: SelectPortalProps): React.ReactNode;
export declare namespace SelectPortal {
  var displayName: string;
}
export declare namespace SelectPortal {
  type Props = SelectPortalProps;
}
/** The backdrop's props: the shared popup backdrop props. */
export type SelectBackdropProps = PopupBackdropProps;
export type SelectBackdropState = PopupBackdropState;
/** An overlay displayed beneath the select popup. Renders a `<div>`. */
export declare function SelectBackdrop(props: SelectBackdropProps): React.ReactElement;
export declare namespace SelectBackdrop {
  var displayName: string;
}
export declare namespace SelectBackdrop {
  type Props = SelectBackdropProps;
  type State = SelectBackdropState;
}
export interface SelectPositionerState extends Omit<PositionerState, "side"> {
  /** The side of the trigger the popup is on; `none` while it is laid over the trigger. */
  side: AnchoredSideRequest | "none";
}
export interface SelectPositionerProps extends Omit<PositionerProps, "className" | "style" | "render" | "ref" | "side">, Omit<PartProps<"div", SelectPositionerState>, keyof PositionerProps> {
  /** Which side of the trigger the popup sits on when it is not laid over the trigger; `inline-start` / `inline-end` follow the text direction. @default "bottom" */
  side?: AnchoredSideRequest | undefined;
  /** CSS class applied to the element, or a function that returns a class based on the positioner's state. */
  className?: PartProps<"div", SelectPositionerState>["className"];
  /** Style applied to the element, or a function that returns a style based on the positioner's state. */
  style?: PartProps<"div", SelectPositionerState>["style"];
  /** Replace the element with a different tag, or compose it with another component: an element or a function returning one. */
  render?: PartProps<"div", SelectPositionerState>["render"];
  /** A ref to the positioner element. */
  ref?: React.Ref<HTMLDivElement> | undefined;
  /** Lay the popup over the trigger so the selected item sits on the value it replaces (not for a touch open, and given up when it does not fit). @default true */
  alignItemWithTrigger?: boolean | undefined;
  /**
   * Kitora extension: place the popup as a bottom sheet (fixed to the viewport's bottom edge, full width) instead of against the trigger: the small-screen
   * presentation. The select is otherwise unchanged (the same keys, focus and dismissal); it is never laid over the trigger then. @default false
   */
  sheet?: boolean | undefined;
}
/** Positions the select popup. Renders a `<div>`. */
export declare function SelectPositioner(componentProps: SelectPositionerProps): React.ReactElement;
export declare namespace SelectPositioner {
  var displayName: string;
}
export declare namespace SelectPositioner {
  type Props = SelectPositionerProps;
  type State = SelectPositionerState;
}
export interface SelectPopupState {
  /** Whether the popup is open. */
  open: boolean;
  /** The side of the trigger the popup is on; `none` while it is laid over the trigger. */
  side: AnchoredSideRequest | "none";
  /** The popup's alignment along the trigger's edge. */
  align: AnchoredAlign;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface SelectPopupProps extends PartProps<"div", SelectPopupState> {
  /** Where focus goes on close: `true` (default: the trigger), `false`, an element ref, or a function. */
  finalFocus?: FinalFocusProp | undefined;
}
/** A container for the select list. Renders a `<div>`. */
export declare function SelectPopup(componentProps: SelectPopupProps): React.ReactElement;
export declare namespace SelectPopup {
  var displayName: string;
}
export declare namespace SelectPopup {
  type Props = SelectPopupProps;
  type State = SelectPopupState;
}
export type SelectListState = Record<string, never>;
/** The list's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type SelectListProps = PartProps<"div", SelectListState>;
/** A container for the select options. Renders a `<div role="listbox">` and is what scrolls. */
export declare function SelectList(componentProps: SelectListProps): React.ReactElement;
export declare namespace SelectList {
  var displayName: string;
}
export declare namespace SelectList {
  type State = SelectListState;
  type Props = SelectListProps;
}
/** The arrow's props: the shared popup arrow props. */
export type SelectArrowProps = ArrowProps;
export type SelectArrowState = ArrowState;
/** Displays an element positioned against the select popup anchor. Not drawn while the popup is laid over the trigger. Renders a `<div>`. */
export declare function SelectArrow(props: SelectArrowProps): React.ReactElement | null;
export declare namespace SelectArrow {
  var displayName: string;
}
export declare namespace SelectArrow {
  type Props = SelectArrowProps;
  type State = SelectArrowState;
}
export type SelectGroupState = Record<string, never>;
/** The group's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type SelectGroupProps = PartProps<"div", SelectGroupState>;
/** Groups related options with a label. Renders a `<div role="group">`. */
export declare function SelectGroup(componentProps: SelectGroupProps): React.ReactElement;
export declare namespace SelectGroup {
  var displayName: string;
}
export declare namespace SelectGroup {
  type State = SelectGroupState;
  type Props = SelectGroupProps;
}
export type SelectGroupLabelState = Record<string, never>;
/** The group label's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type SelectGroupLabelProps = PartProps<"div", SelectGroupLabelState>;
/** An accessible label that is automatically associated with its parent group. Renders a `<div>`. */
export declare function SelectGroupLabel(componentProps: SelectGroupLabelProps): React.ReactElement;
export declare namespace SelectGroupLabel {
  var displayName: string;
}
export declare namespace SelectGroupLabel {
  type State = SelectGroupLabelState;
  type Props = SelectGroupLabelProps;
}
export type SelectSeparatorProps = SeparatorProps;
export type SelectSeparatorState = SeparatorState;
/**
 * A line between groups of options. Renders a `<div>`. Base UI's is the plain `Separator` (`role="separator"`), which ARIA does not allow inside a
 * listbox (its children are options and groups: axe reports `aria-required-children`), so this one is presentational: the line is drawn, the
 * accessibility tree does not see it.
 */
export declare function SelectSeparator(componentProps: SelectSeparatorProps): React.ReactElement;
export declare namespace SelectSeparator {
  var displayName: string;
}
export declare namespace SelectSeparator {
  type Props = SelectSeparatorProps;
  type State = SelectSeparatorState;
}
export interface SelectItemState {
  /** Whether the item cannot be chosen. */
  disabled: boolean;
  /** Whether the item is selected. */
  selected: boolean;
  /** Whether the item is highlighted (by the keyboard or the pointer). */
  highlighted: boolean;
}
export interface SelectItemProps extends Omit<PartProps<"div", SelectItemState>, "id" | "value"> {
  /** A unique value that identifies this item. @default null */
  value?: any;
  /** The text typeahead matches. Default: the item's text content. */
  label?: string | undefined;
  /** Kitora extension: the item's place in the root's `items`, required when the root is `virtualized` (only a window of the items is mounted). */
  index?: number | undefined;
  /** Whether the item cannot be chosen. @default false */
  disabled?: boolean | undefined;
  /** Whether a disabled item stays a stop of the list's keys, typeahead and pointer highlight (Base UI's behaviour); `false` steps over it. @default true */
  focusableWhenDisabled?: boolean | undefined;
  /** Whether the rendered element is a native `<button>`. @default false */
  nativeButton?: boolean | undefined;
  /** The item element's id; one is generated when omitted. */
  id?: string | undefined;
}
/** An individual option in the select popup. Renders a `<div role="option">`. */
export declare const SelectItem: React.MemoExoticComponent<(componentProps: SelectItemProps) => React.ReactElement>;
export declare namespace SelectItem {
  type Props = SelectItemProps;
  type State = SelectItemState;
}
export type SelectItemTextState = Record<string, never>;
/** The item text's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type SelectItemTextProps = PartProps<"div", SelectItemTextState>;
/** A text label of the select item. Renders a `<div>`; the popup lines it up with the value when it is laid over the trigger. */
export declare function SelectItemText(componentProps: SelectItemTextProps): React.ReactElement;
export declare namespace SelectItemText {
  var displayName: string;
}
export declare namespace SelectItemText {
  type State = SelectItemTextState;
  type Props = SelectItemTextProps;
}
export interface SelectItemIndicatorState {
  /** Whether the item is selected. */
  selected: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface SelectItemIndicatorProps extends Omit<PartProps<"span", SelectItemIndicatorState>, "children"> {
  /** What the indicator shows; a check mark when omitted. */
  children?: React.ReactNode;
  /** Whether to keep the indicator mounted while its item is not selected. @default false */
  keepMounted?: boolean | undefined;
}
/** Indicates whether the select item is selected. Renders a `<span>`. */
export declare function SelectItemIndicator(props: SelectItemIndicatorProps): React.ReactElement | null;
export declare namespace SelectItemIndicator {
  var displayName: string;
}
export declare namespace SelectItemIndicator {
  type State = SelectItemIndicatorState;
  type Props = SelectItemIndicatorProps;
}
export interface SelectScrollArrowState {
  /** Which way the arrow scrolls the list. */
  direction: "up" | "down";
  /** Whether the list can scroll further that way, so the arrow shows. */
  visible: boolean;
  /** The side of the trigger the popup is on; `none` while it is laid over the trigger. */
  side: AnchoredSideRequest | "none";
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface SelectScrollArrowProps extends Omit<PartProps<"div", SelectScrollArrowState>, "children"> {
  /** What the arrow shows; a triangle pointing its way when omitted. */
  children?: React.ReactNode;
  /** Whether to keep the arrow mounted while it is not needed. @default false */
  keepMounted?: boolean | undefined;
}
export type SelectScrollUpArrowProps = SelectScrollArrowProps;
export type SelectScrollDownArrowProps = SelectScrollArrowProps;
export type SelectScrollUpArrowState = SelectScrollArrowState;
export type SelectScrollDownArrowState = SelectScrollArrowState;
/** An element that scrolls the list up while the pointer rests on it. Renders a `<div>`; shown only while there is something above. */
export declare function SelectScrollUpArrow(props: SelectScrollUpArrowProps): React.ReactElement | null;
export declare namespace SelectScrollUpArrow {
  var displayName: string;
}
export declare namespace SelectScrollUpArrow {
  type State = SelectScrollUpArrowState;
  type Props = SelectScrollUpArrowProps;
}
/** An element that scrolls the list down while the pointer rests on it. Renders a `<div>`; shown only while there is more below. */
export declare function SelectScrollDownArrow(props: SelectScrollDownArrowProps): React.ReactElement | null;
export declare namespace SelectScrollDownArrow {
  var displayName: string;
}
export declare namespace SelectScrollDownArrow {
  type State = SelectScrollDownArrowState;
  type Props = SelectScrollDownArrowProps;
}
//#endregion
export {};