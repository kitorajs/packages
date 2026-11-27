import { AutocompleteMode } from "../../core/listbox.js";
import { ComboboxChangeEventDetails, ComboboxHighlightEventDetails } from "../combobox/context.js";
import { AriaComboboxProps, ComboboxRootActions } from "../combobox/aria-combobox.js";
import * as React from "react";
//#region src/react/autocomplete/root.d.ts
/** Why the value, the open state or the highlight changed. */
export type AutocompleteRootChangeEventDetails = ComboboxChangeEventDetails;
/** What `onItemHighlighted` hears: why the highlight moved, and the event. */
export type AutocompleteRootHighlightEventDetails = ComboboxHighlightEventDetails;
/** `actionsRef` of an autocomplete root: close the popup, or unmount one kept mounted after closing. */
export type AutocompleteRootActions = ComboboxRootActions;
export interface AutocompleteRootProps<ItemValue> extends Omit<AriaComboboxProps<ItemValue, "none">, "selectionMode" | "selectedValue" | "defaultSelectedValue" | "onSelectedValueChange" | "fillInputOnItemPress" | "itemToStringValue" | "isItemEqualToValue" | "inputValue" | "defaultInputValue" | "onInputValueChange" | "autoComplete" | "formAutoComplete" | "itemToStringLabel" | "multiple"> {
  /** How the list and the text relate: `list` (filtered), `both` (filtered, inline completion), `inline` (all items, inline completion), `none`. @default "list" */
  mode?: AutocompleteMode | undefined;
  /** The text (controlled). */
  value?: string | undefined;
  /** The text at first (uncontrolled). */
  defaultValue?: string | undefined;
  /** Called when the text changes, with why. */
  onValueChange?: ((value: string, eventDetails: AutocompleteRootChangeEventDetails) => void) | undefined;
  /** For object values: the text the input shows when an item is chosen (and a form submits). A `{ value, label }` object needs none. */
  itemToStringValue?: ((itemValue: ItemValue) => string) | undefined;
  /** Whether the popup opens when the input is pressed. @default false */
  openOnInputClick?: boolean | undefined;
}
/** The autocomplete root's state; it has none, since the root renders no element. */
export interface AutocompleteRootState {}
/** Groups all parts of the autocomplete. Doesn't render its own HTML element. */
export declare function AutocompleteRoot<ItemValue>(props: AutocompleteRootProps<ItemValue>): React.ReactElement;
export declare namespace AutocompleteRoot {
  var displayName: string;
}
export declare namespace AutocompleteRoot {
  type Props<ItemValue> = AutocompleteRootProps<ItemValue>;
  type State = AutocompleteRootState;
  type Actions = AutocompleteRootActions;
  type ChangeEventDetails = AutocompleteRootChangeEventDetails;
  type HighlightEventDetails = AutocompleteRootHighlightEventDetails;
}
export interface AutocompleteValueProps {
  /** What to show: a node, or a function of the text. Default: the text. */
  children?: React.ReactNode | ((inputValue: string) => React.ReactNode);
}
/** The text of the autocomplete as a node (a preview of what is typed). Renders no element of its own. */
export declare function AutocompleteValue(props: AutocompleteValueProps): React.ReactElement;
export declare namespace AutocompleteValue {
  var displayName: string;
}
export declare namespace AutocompleteValue {
  type Props = AutocompleteValueProps;
}
//#endregion