import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { FieldRootState } from "../field/context.js";
import * as React from "react";
//#region src/react/combobox/input.d.ts
export type ComboboxLabelState = FieldRootState;
/** The label's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxLabelProps = PartProps<"div", ComboboxLabelState>;
/** An accessible label that is automatically associated with the combobox trigger (when the input is in the popup). Renders a `<div>`. */
export declare function ComboboxLabel(props: ComboboxLabelProps): React.ReactElement;
export declare namespace ComboboxLabel {
  var displayName: string;
}
export declare namespace ComboboxLabel {
  type State = ComboboxLabelState;
  type Props = ComboboxLabelProps;
}
export interface ComboboxValueProps {
  /** What to show: a node, or a function of the chosen value. Default: the chosen item's label (read from `items`). */
  children?: React.ReactNode | ((selectedValue: any) => React.ReactNode);
  /** What to show while nothing is chosen. */
  placeholder?: React.ReactNode | undefined;
}
/** The chosen value as text, for a combobox that shows it outside the input (a trigger). Renders no element of its own. */
export declare function ComboboxValue(props: ComboboxValueProps): React.ReactElement;
export declare namespace ComboboxValue {
  var displayName: string;
}
export declare namespace ComboboxValue {
  type Props = ComboboxValueProps;
}
export interface ComboboxInputState extends FieldRootState {
  /** Whether the popup is open. */
  open: boolean;
  /** Whether the combobox is read-only. */
  readOnly: boolean;
  /** The side of the input the popup is on (null while closed). */
  popupSide: string | null;
  /** Whether the list has no items to show. */
  listEmpty: boolean;
}
export interface ComboboxInputProps extends PartProps<"input", ComboboxInputState> {
  /** Whether the input should ignore user interaction. @default false */
  disabled?: boolean | undefined;
}
/** A text input to search for items in the list. Renders an `<input>` with `role="combobox"`. */
export declare function ComboboxInput(componentProps: ComboboxInputProps): React.ReactElement;
export declare namespace ComboboxInput {
  var displayName: string;
}
export declare namespace ComboboxInput {
  type State = ComboboxInputState;
  type Props = ComboboxInputProps;
}
export interface ComboboxInputGroupState extends ComboboxInputState {
  /** Whether nothing is chosen. */
  placeholder: boolean;
}
/** The input group's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxInputGroupProps = PartProps<"div", ComboboxInputGroupState>;
/** A wrapper for the input and its buttons and chips; a press on it focuses the input. Renders a `<div>`. */
export declare function ComboboxInputGroup(componentProps: ComboboxInputGroupProps): React.ReactElement;
export declare namespace ComboboxInputGroup {
  var displayName: string;
}
export declare namespace ComboboxInputGroup {
  type State = ComboboxInputGroupState;
  type Props = ComboboxInputGroupProps;
}
export interface ComboboxTriggerState extends FieldRootState {
  /** Whether the popup is open. */
  open: boolean;
  /** The side of the input the popup is on (null while closed). */
  popupSide: string | null;
  /** Whether the list has no items to show. */
  listEmpty: boolean;
  /** Whether nothing is chosen. */
  placeholder: boolean;
}
export interface ComboboxTriggerProps extends PartProps<"button", ComboboxTriggerState> {
  /** Whether the rendered element is a native `<button>`. @default true */
  nativeButton?: boolean | undefined;
  /** Whether the trigger ignores user interaction; the combobox's and the field's `disabled` disable it too. @default false */
  disabled?: boolean | undefined;
}
/** A button that opens the popup (and, with the input inside the popup, is the combobox itself). Renders a `<button>`. */
export declare function ComboboxTrigger(componentProps: ComboboxTriggerProps): React.ReactElement;
export declare namespace ComboboxTrigger {
  var displayName: string;
}
export declare namespace ComboboxTrigger {
  type State = ComboboxTriggerState;
  type Props = ComboboxTriggerProps;
}
/** The icon's state: empty. */
export type ComboboxIconState = Record<string, never>;
/** The icon's props: a `<span>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxIconProps = PartProps<"span", ComboboxIconState>;
/** An icon that indicates that the trigger button opens the popup. Renders a `<span>`. */
export declare function ComboboxIcon(componentProps: ComboboxIconProps): React.ReactElement;
export declare namespace ComboboxIcon {
  var displayName: string;
}
export declare namespace ComboboxIcon {
  type State = ComboboxIconState;
  type Props = ComboboxIconProps;
}
export interface ComboboxClearState {
  /** Whether the clear button is disabled (by the field, the combobox or its own prop). */
  disabled: boolean;
  /** Whether the popup is open. */
  open: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface ComboboxClearProps extends PartProps<"button", ComboboxClearState> {
  /** Whether the rendered element is a native `<button>`. @default true */
  nativeButton?: boolean | undefined;
  /** Whether the clear button ignores user interaction; the combobox's and the field's `disabled` disable it too. @default false */
  disabled?: boolean | undefined;
  /** Whether to keep the button mounted while there is nothing to clear. @default false */
  keepMounted?: boolean | undefined;
}
/** Clears the value (and the text) when pressed. Renders a `<button>`, shown while there is something to clear. */
export declare function ComboboxClear(componentProps: ComboboxClearProps): React.ReactElement | null;
export declare namespace ComboboxClear {
  var displayName: string;
}
export declare namespace ComboboxClear {
  type State = ComboboxClearState;
  type Props = ComboboxClearProps;
}
//#endregion