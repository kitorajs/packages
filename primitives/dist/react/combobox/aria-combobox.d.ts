import { ListboxGroup, ListboxItemFilter } from "../../core/listbox.js";
import { PopupRootActions } from "../popup/root.js";
import { ComboboxChangeEventDetails, ComboboxHighlightEventDetails, ComboboxSelectionMode } from "./context.js";
import * as React from "react";
//#region src/react/combobox/aria-combobox.d.ts
/** `actionsRef`: `unmount()` (a combobox given one stays mounted after it closes until `unmount()` is called) and `close()`. */
export type ComboboxRootActions = PopupRootActions;
type ValueOf<Value, Mode extends ComboboxSelectionMode> = Mode extends "multiple" ? Value[] : Value;
export interface AriaComboboxProps<Value, Mode extends ComboboxSelectionMode = "none"> {
  /** The combobox's parts: `Combobox.Input`, `Combobox.Portal` and the rest. */
  children?: React.ReactNode;
  /** Identifies the field when a form is submitted. */
  name?: string | undefined;
  /** Identifies the form that owns the hidden input; useful when the combobox is rendered outside the form. */
  form?: string | undefined;
  /** The id of the component (its input, or its trigger when the input is inside the popup). */
  id?: string | undefined;
  /** Whether the user must choose a value before submitting a form. @default false */
  required?: boolean | undefined;
  /** Whether the user should be unable to choose a different option from the popup. @default false */
  readOnly?: boolean | undefined;
  /** Whether the component should ignore user interaction. @default false */
  disabled?: boolean | undefined;
  /** Whether the popup is initially open (uncontrolled). @default false */
  defaultOpen?: boolean | undefined;
  /** Whether the popup is open (controlled). */
  open?: boolean | undefined;
  /** Called when the popup opens or closes, with why. */
  onOpenChange?: ((open: boolean, eventDetails: ComboboxChangeEventDetails) => void) | undefined;
  /** Called after any animations complete when the popup opens or closes. */
  onOpenChangeComplete?: ((open: boolean) => void) | undefined;
  /** Whether the popup opens when the input is pressed. @default true */
  openOnInputClick?: boolean | undefined;
  /** Whether the first matching item is highlighted: `true` after the user types (kept while the query changes), `"always"` as soon as the list opens. @default false */
  autoHighlight?: boolean | "always" | undefined;
  /** Whether the highlight stays when the pointer leaves the list. @default false */
  keepHighlight?: boolean | undefined;
  /** Whether moving the pointer over items highlights them. Off, CSS `:hover` and the keyboard highlight (`data-highlighted`) can differ. @default true */
  highlightItemOnHover?: boolean | undefined;
  /** Whether the arrow keys loop through the list and back to the input (APG: the input is part of the loop). @default true */
  loopFocus?: boolean | undefined;
  /**
   * Whether Home and End on the input move the highlight to the first and the last item instead of the caret (a command menu, where the list is the point and the
   * text is a filter). Only while the list is showing. @default false
   */
  homeEndKeys?: boolean | undefined;
  /**
   * The value of the item to highlight (controlled from outside; `onItemHighlighted` reports every change the user makes). The highlight moves to the item whose
   * value equals it whenever this prop or the listed items change; `undefined` leaves the highlight to the user. A value no listed item has is ignored.
   */
  highlightedValue?: Value | null | undefined;
  /** The input value (controlled). */
  inputValue?: string | undefined;
  /** Called when the input value changes, with why. */
  onInputValueChange?: ((value: string, eventDetails: ComboboxChangeEventDetails) => void) | undefined;
  /** The input value at first (uncontrolled). */
  defaultInputValue?: string | undefined;
  /** Imperative actions: `unmount()` (the popup then stays mounted after closing until it is called) and `close()`. */
  actionsRef?: React.RefObject<ComboboxRootActions | null> | undefined;
  /** Called when an item is highlighted or unhighlighted (`undefined` for none) with why (`keyboard`, `pointer`, `none` for code) and its index. */
  onItemHighlighted?: ((itemValue: Value | undefined, eventDetails: ComboboxHighlightEventDetails) => void) | undefined;
  /** A ref to the hidden input element. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** Whether the items are laid out as a grid (`Combobox.Row` rows). @default false */
  grid?: boolean | undefined;
  /** The items: a flat array or an array of groups (`{ value, items }`). With them the root filters, limits and labels the values itself. */
  items?: readonly any[] | readonly ListboxGroup[] | undefined;
  /** The items to list, filtered by you (see `useFilter`); the root then does not filter `items`. */
  filteredItems?: readonly any[] | readonly ListboxGroup[] | undefined;
  /** Matches an item against the query; `null` lists every item. Default: `contains` under `Intl.Collator`. */
  filter?: null | ListboxItemFilter<Value> | undefined;
  /** For object values: the text the input shows. A `{ value, label }` object needs none. */
  itemToStringLabel?: ((itemValue: Value) => string) | undefined;
  /** For object values: the text a form submits. A `{ value, label }` object needs none. */
  itemToStringValue?: ((itemValue: Value) => string) | undefined;
  /** For object values that are not the same reference: whether an item's value is the selected one. @default Object.is */
  isItemEqualToValue?: ((itemValue: Value, value: Value) => boolean) | undefined;
  /** The items are virtualized by you: give each `Combobox.Item` its `index`. @default false */
  virtualized?: boolean | undefined;
  /** The list is rendered where you put it, with no popup. @default false */
  inline?: boolean | undefined;
  /** `true`: the page is blocked and its scroll locked while the popup is open. @default false */
  modal?: boolean | undefined;
  /** The most items listed (-1: no limit). @default -1 */
  limit?: number | undefined;
  /** How the input completes: `list` (filtered), `both` (filtered, and shows the highlighted item), `inline` (all items, shows the highlighted item), `none`. Sets `aria-autocomplete`. @default "list" */
  autoComplete?: "list" | "both" | "inline" | "none" | undefined;
  /** A hint to the browser for autofill, on the hidden input (the `autocomplete` attribute). */
  formAutoComplete?: string | undefined;
  /** The locale of the string comparison. Default: the runtime's. */
  locale?: Intl.LocalesArgument | undefined;
  /** Whether choosing an item submits the owning form. @default false */
  submitOnItemClick?: boolean | undefined;
  /** What it remembers: `single`, `multiple` or `none`. @default "none" */
  selectionMode?: Mode | undefined;
  /** The chosen value (controlled); an array when multiple. */
  selectedValue?: ValueOf<Value, Mode> | null | undefined;
  /** The chosen value at first (uncontrolled). */
  defaultSelectedValue?: ValueOf<Value, Mode> | null | undefined;
  /** Called when the chosen value changes, with why. */
  onSelectedValueChange?: ((value: ValueOf<Value, Mode> | (Mode extends "multiple" ? never : null), eventDetails: ComboboxChangeEventDetails) => void) | undefined;
  /** `selectionMode="none"`: whether choosing an item fills the input. @default true */
  fillInputOnItemPress?: boolean | undefined;
}
//#endregion
export {};