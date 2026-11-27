import { PartProps } from "../componentProps.js";
import { SeparatorProps } from "../separator.js";
import { NativeButtonProps } from "../buttonProps.js";
import * as React from "react";
//#region src/react/toolbar/toolbar.d.ts
type Orientation = "horizontal" | "vertical";
export interface ToolbarRootState {
  /** Whether the toolbar is disabled. */
  disabled: boolean;
  /** The toolbar's orientation. */
  orientation: Orientation;
}
export interface ToolbarRootProps extends PartProps<"div", ToolbarRootState> {
  /** Disables every button and input in the toolbar. @default false */
  disabled?: boolean | undefined;
  /** The direction the arrow keys move in. @default "horizontal" */
  orientation?: Orientation | undefined;
  /** Whether the arrow keys wrap from the last item to the first and back. @default true */
  loopFocus?: boolean | undefined;
}
/** A container for grouping a set of controls: buttons, toggle groups, menus. Renders a `<div role="toolbar">`. */
export declare function ToolbarRoot(componentProps: ToolbarRootProps): React.ReactElement;
export declare namespace ToolbarRoot {
  var displayName: string;
}
export declare namespace ToolbarRoot {
  type Props = ToolbarRootProps;
  type State = ToolbarRootState;
  type Orientation = "horizontal" | "vertical";
}
export interface ToolbarGroupState {
  /** Whether the group is disabled (itself or the toolbar). */
  disabled: boolean;
  /** The toolbar's orientation (`data-orientation`). */
  orientation: Orientation;
}
export interface ToolbarGroupProps extends PartProps<"div", ToolbarGroupState> {
  /** Disables every button and input in the group. @default false */
  disabled?: boolean | undefined;
}
/** Groups several toolbar items. Renders a `<div role="group">`. */
export declare function ToolbarGroup(componentProps: ToolbarGroupProps): React.ReactElement;
export declare namespace ToolbarGroup {
  var displayName: string;
}
export declare namespace ToolbarGroup {
  type Props = ToolbarGroupProps;
  type State = ToolbarGroupState;
}
export interface ToolbarButtonState extends ToolbarRootState {
  /** Whether the button stays focusable while disabled. */
  focusable: boolean;
}
export interface ToolbarButtonProps extends NativeButtonProps, PartProps<"button", ToolbarButtonState> {
  /** Disables the button. @default false */
  disabled?: boolean | undefined;
  /** Whether the button stays focusable (and a stop of the toolbar) while disabled. @default true */
  focusableWhenDisabled?: boolean | undefined;
}
/** A button that can be used as is or as the trigger of another part. Renders a `<button>`. */
export declare function ToolbarButton(componentProps: ToolbarButtonProps): React.ReactElement;
export declare namespace ToolbarButton {
  var displayName: string;
}
export declare namespace ToolbarButton {
  type Props = ToolbarButtonProps;
  type State = ToolbarButtonState;
}
export interface ToolbarLinkState {
  /** The toolbar's orientation (`data-orientation`). */
  orientation: Orientation;
}
/** The link's props: an `<a>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface ToolbarLinkProps extends PartProps<"a", ToolbarLinkState> {}
/** A link in the toolbar (a link cannot be disabled). Renders an `<a>`. */
export declare function ToolbarLink(componentProps: ToolbarLinkProps): React.ReactElement;
export declare namespace ToolbarLink {
  var displayName: string;
}
export declare namespace ToolbarLink {
  type Props = ToolbarLinkProps;
  type State = ToolbarLinkState;
}
export interface ToolbarInputState extends ToolbarRootState {
  /** Whether the input stays focusable while disabled. */
  focusable: boolean;
}
export interface ToolbarInputProps extends PartProps<"input", ToolbarInputState> {
  /** The starting value when uncontrolled. */
  defaultValue?: React.ComponentPropsWithRef<"input">["defaultValue"] | undefined;
  /** Disables the input. @default false */
  disabled?: boolean | undefined;
  /** Whether the input stays focusable (and a stop of the toolbar) while disabled. @default true */
  focusableWhenDisabled?: boolean | undefined;
}
/** A native input that takes part in the toolbar's keyboard navigation. Renders an `<input>`. */
export declare function ToolbarInput(componentProps: ToolbarInputProps): React.ReactElement;
export declare namespace ToolbarInput {
  var displayName: string;
}
export declare namespace ToolbarInput {
  type Props = ToolbarInputProps;
  type State = ToolbarInputState;
}
export interface ToolbarSeparatorProps extends SeparatorProps {}
export type ToolbarSeparatorState = {
  /** Which way the separator runs: across the toolbar (`data-orientation`). */
  orientation: Orientation;
};
/** A divider between items, across the toolbar. Renders a `<div role="separator">`. */
export declare function ToolbarSeparator(props: ToolbarSeparatorProps): React.ReactElement;
export declare namespace ToolbarSeparator {
  var displayName: string;
}
export declare namespace ToolbarSeparator {
  type Props = ToolbarSeparatorProps;
  type State = ToolbarSeparatorState;
}
//#endregion
export {};