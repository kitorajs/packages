import { PartProps } from "../componentProps.js";
import * as React from "react";
//#region src/react/combobox/chips.d.ts
/** The chips container's state: empty. */
export type ComboboxChipsState = Record<string, never>;
/** The chips container's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxChipsProps = PartProps<"div", ComboboxChipsState>;
/** A container for the chips of a multiple combobox. Renders a `<div>` (a `role="toolbar"` while it holds chips). */
export declare function ComboboxChips(componentProps: ComboboxChipsProps): React.ReactElement;
export declare namespace ComboboxChips {
  var displayName: string;
}
export declare namespace ComboboxChips {
  type State = ComboboxChipsState;
  type Props = ComboboxChipsProps;
}
export interface ComboboxChipState {
  /** Whether the combobox is disabled. */
  disabled: boolean;
}
/** The chip's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export type ComboboxChipProps = PartProps<"div", ComboboxChipState>;
/** An individual chip that represents a value in a multiple combobox. Renders a `<div>`. */
export declare function ComboboxChip(componentProps: ComboboxChipProps): React.ReactElement;
export declare namespace ComboboxChip {
  var displayName: string;
}
export declare namespace ComboboxChip {
  type State = ComboboxChipState;
  type Props = ComboboxChipProps;
}
export interface ComboboxChipRemoveState {
  /** Whether the remove button is disabled (by the combobox or its own prop). */
  disabled: boolean;
}
export interface ComboboxChipRemoveProps extends PartProps<"button", ComboboxChipRemoveState> {
  /** Whether the rendered element is a native `<button>`. @default true */
  nativeButton?: boolean | undefined;
  /** Whether the remove button ignores user interaction; a disabled combobox disables it too. @default false */
  disabled?: boolean | undefined;
}
/** A button that removes its chip. Renders a `<button>`. */
export declare function ComboboxChipRemove(componentProps: ComboboxChipRemoveProps): React.ReactElement;
export declare namespace ComboboxChipRemove {
  var displayName: string;
}
export declare namespace ComboboxChipRemove {
  type State = ComboboxChipRemoveState;
  type Props = ComboboxChipRemoveProps;
}
//#endregion