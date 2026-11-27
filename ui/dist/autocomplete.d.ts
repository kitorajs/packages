import { HighlightProps } from "./highlight.js";
import { Autocomplete as Autocomplete$1 } from "@kitora/primitives/react";
//#region src/autocomplete.d.ts
/** An autocomplete root: the text, the open state, the suggestions. Renders no element. */
declare function Autocomplete<ItemValue>(props: Autocomplete$1.Root.Props<ItemValue>): import("react/jsx-runtime").JSX.Element;
/** The text as a node (a preview of what is typed). Renders no element. */
declare function AutocompleteValue(props: Autocomplete$1.Value.Props): import("react/jsx-runtime").JSX.Element;
/** A button that opens the suggestions. Inside `AutocompleteInput` (`showTrigger`) it is an icon button of the group. */
declare function AutocompleteTrigger({ className, children, ...props }: Autocomplete$1.Trigger.Props): import("react/jsx-runtime").JSX.Element;
/** Empties the text and keeps focus in the input; it is there only while there is text. */
declare function AutocompleteClear({ className, ...props }: Autocomplete$1.Clear.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The input, in a group the popup is anchored to. `showTrigger` puts a chevron button at the end, `showClear` a clear button (which replaces the chevron while there
 * is text); `children` go in the group after them. `className` is the group's. Give the input its own `aria-label`, or a `Field.Label`.
 */
declare function AutocompleteInput({ className, inputClassName, children, disabled, showTrigger, showClear, triggerLabel, clearLabel, ...props }: Omit<Autocomplete$1.Input.Props, "className"> & {
  /** The group's class (the input inside it is styled by the group). */
  className?: string;
  /** The `<input>`'s own class, merged after the group's control classes. */
  inputClassName?: string;
  /** A chevron button that opens the suggestions. @default false */
  showTrigger?: boolean;
  /** A clear button, shown while there is text. @default false */
  showClear?: boolean;
  /** The chevron button's name for screen readers. @default "Show suggestions" */
  triggerLabel?: string;
  /** The clear button's name for screen readers. @default "Clear" */
  clearLabel?: string;
}): import("react/jsx-runtime").JSX.Element;
/** An overlay behind the popup (`backdrop` on `AutocompleteContent` adds it). */
declare function AutocompleteBackdrop({ className, ...props }: Autocomplete$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/** The popup: portal, positioner and popup, as wide as the input group it is anchored to. Put an `AutocompleteList` in it. */
declare function AutocompleteContent({ className, side, sideOffset, align, alignOffset, anchor, container, backdrop, ...props }: Autocomplete$1.Popup.Props & Pick<Autocomplete$1.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset" | "anchor"> & Pick<Autocomplete$1.Portal.Props, "container"> & {
  /** Draw an overlay behind the popup. @default false */
  backdrop?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The list the input controls (`role="listbox"`); give it a function of a suggestion to render the filtered `items`. It scrolls when it is taller than the room. */
declare function AutocompleteList({ className, ...props }: Autocomplete$1.List.Props): import("react/jsx-runtime").JSX.Element;
/** One suggestion. The highlight is `data-highlighted`; choosing it puts its text in the input. */
declare function AutocompleteItem({ className, ...props }: Autocomplete$1.Item.Props): import("react/jsx-runtime").JSX.Element;
/**
 * A suggestion's text with the typed query marked (`@kitora/ui/highlight`): `<AutocompleteItem value={x}><AutocompleteItemText>{x}</AutocompleteItemText></AutocompleteItem>`.
 * The query is the input's current text, read from the root; pass `query` to mark something else (a server's match, the query before an inline completion
 * rewrote the input in `both` / `inline` mode). The marks are presentational: the option's accessible name stays its full text.
 */
declare function AutocompleteItemText({ children, query, ...props }: Omit<HighlightProps, "text" | "query" | "ranges" | "indices"> & {
  /** The suggestion's full text, the string the marks are drawn in. */
  children: string;
  /** The text to mark instead of the input's current text (a server's match, the query before an inline completion). */
  query?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A group of suggestions under one `AutocompleteLabel`. */
declare function AutocompleteGroup({ className, ...props }: Autocomplete$1.Group.Props): import("react/jsx-runtime").JSX.Element;
/** A group's heading (an `Autocomplete.GroupLabel`): it names the group. */
declare function AutocompleteLabel({ className, ...props }: Autocomplete$1.GroupLabel.Props): import("react/jsx-runtime").JSX.Element;
/** Renders the filtered suggestions of a group (or of the list): give it a function of a suggestion. Renders no element. */
declare function AutocompleteCollection(props: Autocomplete$1.Collection.Props): import("react/jsx-runtime").JSX.Element;
/** Its children show only while no suggestion matches (a live region that is always in the document, so the text is announced when it appears). */
declare function AutocompleteEmpty({ className, ...props }: Autocomplete$1.Empty.Props): import("react/jsx-runtime").JSX.Element;
/** A message a screen reader announces politely: "Searching…", a count. */
declare function AutocompleteStatus({ className, ...props }: Autocomplete$1.Status.Props): import("react/jsx-runtime").JSX.Element;
/** A thin rule between suggestions or groups. */
declare function AutocompleteSeparator({ className, ...props }: Autocomplete$1.Separator.Props): import("react/jsx-runtime").JSX.Element;
/** The bare collator matchers (`contains`, `startsWith`, `endsWith`, `exact`), for a list that filters `items` itself and hands them to the root's `filteredItems`. */
declare const useAutocompleteFilter: typeof Autocomplete$1.useFilter;
/** The suggestions the root listed after filtering (groups when `items` are groups); call it inside the root. */
declare const useAutocompleteFilteredItems: typeof Autocomplete$1.useFilteredItems;
//#endregion
export { Autocomplete, AutocompleteBackdrop, AutocompleteClear, AutocompleteCollection, AutocompleteContent, AutocompleteEmpty, AutocompleteGroup, AutocompleteInput, AutocompleteItem, AutocompleteItemText, AutocompleteLabel, AutocompleteList, AutocompleteSeparator, AutocompleteStatus, AutocompleteTrigger, AutocompleteValue, useAutocompleteFilter, useAutocompleteFilteredItems };