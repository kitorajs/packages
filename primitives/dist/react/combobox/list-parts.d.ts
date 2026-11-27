import { PartProps } from "../componentProps.js";
import { TransitionStatus } from "../transition-status.js";
import { SeparatorProps, SeparatorState } from "../separator.js";
import * as React from "react";
//#region src/react/combobox/list-parts.d.ts
export interface ComboboxItemState {
  /** Whether the item cannot be chosen. */
  disabled: boolean;
  /** Whether the item is selected. */
  selected: boolean;
  /** Whether the item is highlighted (by the keyboard or the pointer). */
  highlighted: boolean;
}
export interface ComboboxItemProps extends Omit<PartProps<"div", ComboboxItemState>, "value"> {
  /** A unique value that identifies this item (what the root's `items` hold). @default null */
  value?: any;
  /** The item's place in the list: required when the list is virtualized (only some items are mounted), optional otherwise. */
  index?: number | undefined;
  /** The text typeahead and the input match; default: the item's text content. */
  label?: string | undefined;
  /** Whether the item cannot be chosen (it can still be highlighted). @default false */
  disabled?: boolean | undefined;
  /** Whether the rendered element is a native `<button>`. A `<div>` is better: a focusable item would take focus from the input. @default false */
  nativeButton?: boolean | undefined;
}
/** An individual item in the list. Renders a `<div role="option">` (`gridcell` inside a `Row`). */
export declare const ComboboxItem: React.MemoExoticComponent<(componentProps: ComboboxItemProps) => React.ReactElement>;
export declare namespace ComboboxItem {
  type Props = ComboboxItemProps;
  type State = ComboboxItemState;
}
export interface ComboboxItemIndicatorState {
  /** Whether the item is selected. */
  selected: boolean;
  /** `starting` on the first frame of the enter transition, `ending` while the exit runs, `undefined` otherwise. */
  transitionStatus: TransitionStatus;
}
export interface ComboboxItemIndicatorProps extends Omit<PartProps<"span", ComboboxItemIndicatorState>, "children"> {
  /** What the indicator shows; a check mark when omitted. */
  children?: React.ReactNode;
  /** Whether to keep the indicator mounted while its item is not selected. @default false */
  keepMounted?: boolean | undefined;
}
/** Indicates whether the item is selected. Renders a `<span>`. */
export declare function ComboboxItemIndicator(props: ComboboxItemIndicatorProps): React.ReactElement | null;
export declare namespace ComboboxItemIndicator {
  var displayName: string;
}
export declare namespace ComboboxItemIndicator {
  type State = ComboboxItemIndicatorState;
  type Props = ComboboxItemIndicatorProps;
}
/** The group's state: empty. */
export type ComboboxGroupState = Record<string, never>;
export interface ComboboxGroupProps extends PartProps<"div", ComboboxGroupState> {
  /** The items of this group (`group.items` of the root's grouped `items`), for the `Combobox.Collection` inside it. */
  items?: readonly any[] | undefined;
}
/** Groups related items with a label. Renders a `<div role="group">`. */
export declare function ComboboxGroup(componentProps: ComboboxGroupProps): React.ReactElement;
export declare namespace ComboboxGroup {
  var displayName: string;
}
export declare namespace ComboboxGroup {
  type State = ComboboxGroupState;
  type Props = ComboboxGroupProps;
}
/** The group label's state: empty. */
export type ComboboxGroupLabelState = Record<string, never>;
/** The group label's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxGroupLabelProps = PartProps<"div", ComboboxGroupLabelState>;
/** An accessible label that is automatically associated with its parent group. Renders a `<div>`. */
export declare function ComboboxGroupLabel(componentProps: ComboboxGroupLabelProps): React.ReactElement;
export declare namespace ComboboxGroupLabel {
  var displayName: string;
}
export declare namespace ComboboxGroupLabel {
  type State = ComboboxGroupLabelState;
  type Props = ComboboxGroupLabelProps;
}
export interface ComboboxCollectionProps {
  /** Renders one item: a function of the item and its index. */
  children: (item: any, index: number) => React.ReactNode;
}
/** Renders the items to list with a function: the root's filtered items, or (inside a `Combobox.Group` with `items`) that group's. Renders no element. */
export declare function ComboboxCollection(props: ComboboxCollectionProps): React.ReactElement | null;
export declare namespace ComboboxCollection {
  var displayName: string;
}
export declare namespace ComboboxCollection {
  type Props = ComboboxCollectionProps;
}
/** The row's state: empty. */
export type ComboboxRowState = Record<string, never>;
/** The row's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxRowProps = PartProps<"div", ComboboxRowState>;
/** A row of a grid list (the root's `grid`): its items are cells and the arrow keys move along it. Renders a `<div role="row">`. */
export declare function ComboboxRow(componentProps: ComboboxRowProps): React.ReactElement;
export declare namespace ComboboxRow {
  var displayName: string;
}
export declare namespace ComboboxRow {
  type State = ComboboxRowState;
  type Props = ComboboxRowProps;
}
export type ComboboxSeparatorProps = SeparatorProps;
export type ComboboxSeparatorState = SeparatorState;
/**
 * A line between groups of items. Renders a `<div>`. Base UI's is the plain `Separator` (`role="separator"`), which ARIA does not allow inside a listbox (its children are
 * options and groups: axe reports `aria-required-children`), so this one is presentational, as `Select.Separator` is.
 */
export declare function ComboboxSeparator(componentProps: ComboboxSeparatorProps): React.ReactElement;
export declare namespace ComboboxSeparator {
  var displayName: string;
}
export declare namespace ComboboxSeparator {
  type Props = ComboboxSeparatorProps;
  type State = ComboboxSeparatorState;
}
//#endregion