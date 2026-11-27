import { HighlightProps } from "./highlight.js";
import { Autocomplete, Combobox as Combobox$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/combobox.d.ts
/** A combobox root: the value, the typed text, the open state, the items. Renders no element. */
declare function Combobox<Value, Multiple extends boolean | undefined = false>(props: Combobox$1.Root.Props<Value, Multiple>): import("react/jsx-runtime").JSX.Element;
/** The chosen value as text, for a combobox that shows it outside the input (a trigger button). Renders no element. */
declare function ComboboxValue(props: Combobox$1.Value.Props): import("react/jsx-runtime").JSX.Element;
/** The button that opens the popup: a chevron by default. Inside `ComboboxInput` (`showTrigger`) it is an icon button of the group. */
declare function ComboboxTrigger({ className, children, ...props }: Combobox$1.Trigger.Props): import("react/jsx-runtime").JSX.Element;
/** Empties the text and the value and keeps focus in the input; it is there only while there is something to clear. */
declare function ComboboxClear({ className, ...props }: Combobox$1.Clear.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The input, in a group the popup is anchored to. `showTrigger` (default) puts a chevron button at the end, `showClear` a clear button (which replaces the chevron
 * while there is something to clear); `children` go in the group after them. `className` is the group's. Give the input its own `aria-label`, or a `Field.Label`.
 */
declare function ComboboxInput({ className, inputClassName, children, disabled, showTrigger, showClear, triggerLabel, clearLabel, ...props }: Omit<Combobox$1.Input.Props, "className"> & {
  /** The group's class (the input inside it is styled by the group). */
  className?: string;
  /** The `<input>`'s own class, merged after the group's control classes. */
  inputClassName?: string;
  /** A chevron button that opens the popup. @default true */
  showTrigger?: boolean;
  /** A clear button, shown while there is something to clear. @default false */
  showClear?: boolean;
  /** The chevron button's name for screen readers. @default "Show suggestions" */
  triggerLabel?: string;
  /** The clear button's name for screen readers. @default "Clear" */
  clearLabel?: string;
}): import("react/jsx-runtime").JSX.Element;
/** An overlay behind the popup (`backdrop` on `ComboboxContent` adds it). */
declare function ComboboxBackdrop({ className, ...props }: Combobox$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The popup: portal, positioner and popup, as wide as what it is anchored to (the input group, the chips box with `anchor`, or the trigger when the search box is
 * in the popup). Put a `ComboboxList` in it (and, for a search box in the popup, a `ComboboxInput` before the list).
 */
declare function ComboboxContent({ className, side, sideOffset, align, alignOffset, anchor, container, backdrop, ...props }: Combobox$1.Popup.Props & Pick<Combobox$1.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset" | "anchor"> & Pick<Combobox$1.Portal.Props, "container"> & {
  /** Draw an overlay behind the popup. @default false */
  backdrop?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** The list the input controls (`role="listbox"`); give it a function of an item to render the filtered `items`. It scrolls when it is taller than the room. */
declare function ComboboxList({ className, ...props }: Combobox$1.List.Props): import("react/jsx-runtime").JSX.Element;
/** One option in the combobox's list, with a check mark at the end while it is selected. */
declare function ComboboxItem({ className, children, ...props }: Combobox$1.Item.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The text of an item with the typed query marked (`@kitora/ui/highlight`): `<ComboboxItem value={x}><ComboboxItemText>{x}</ComboboxItemText></ComboboxItem>`.
 * The query is the input's current text, read from the root; pass `query` to mark something else (a server's match, the query before an inline completion).
 * The marks are presentational: the option's accessible name stays its full text.
 */
declare function ComboboxItemText({ children, query, ...props }: Omit<HighlightProps, "text" | "query" | "ranges" | "indices"> & {
  /** The item's full text, the string the marks are drawn in. */
  children: string;
  /** The text to mark instead of the input's current text (a server's match, the query before an inline completion). */
  query?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * A row of a grid list (a `grid` root, the primitives' `Combobox.Row`, `role="row"`): its items are cells, ←/→ move along the row and ↑/↓ between rows.
 * The cells share the row's width, centred, with no check mark (a picked cell shows by its fill); for an emoji or a colour swatch picker.
 */
declare function ComboboxRow({ className, ...props }: Combobox$1.Row.Props): import("react/jsx-runtime").JSX.Element;
/** A group of options under one `ComboboxLabel`. */
declare function ComboboxGroup({ className, ...props }: Combobox$1.Group.Props): import("react/jsx-runtime").JSX.Element;
/** A group's heading (a `Combobox.GroupLabel`): it names the group. */
declare function ComboboxLabel({ className, ...props }: Combobox$1.GroupLabel.Props): import("react/jsx-runtime").JSX.Element;
/** Renders the filtered items of a group (or of the list): give it a function of an item. Renders no element. */
declare function ComboboxCollection(props: Combobox$1.Collection.Props): import("react/jsx-runtime").JSX.Element;
/** Its children show only while no item matches (a live region that is always in the document, so the text is announced when it appears). */
declare function ComboboxEmpty({ className, ...props }: Combobox$1.Empty.Props): import("react/jsx-runtime").JSX.Element;
/** A message a screen reader announces politely: "Searching…", a count. */
declare function ComboboxStatus({ className, ...props }: Combobox$1.Status.Props): import("react/jsx-runtime").JSX.Element;
/** A thin rule between options or groups. */
declare function ComboboxSeparator({ className, ...props }: Combobox$1.Separator.Props): import("react/jsx-runtime").JSX.Element;
/**
 * The box of a `multiple` combobox: the chips and the input inside it, drawn like the input. A press on it focuses the input, and ← at the start of the input
 * walks to the chips. Anchor the popup to it with `useComboboxAnchor` and `ComboboxContent`'s `anchor`.
 */
declare function ComboboxChips({ className, ...props }: Combobox$1.Chips.Props): import("react/jsx-runtime").JSX.Element;
/**
 * A chosen value in the chips box, with a remove button (`showRemove`, on by default). Backspace and Delete on it remove it. The remove button is named
 * after the chip ("Remove Astro"), so a screen reader tells the buttons apart; `removeLabel` replaces the wording (a string, or a function of the chip's text).
 */
declare function ComboboxChip({ className, children, showRemove, removeLabel, removeProps, ...props }: Combobox$1.Chip.Props & {
  /** A button that removes the chip. @default true */
  showRemove?: boolean;
  /** The remove button's name: a string, or a function of the chip's text. @default (text) => `Remove ${text}` */
  removeLabel?: string | ((chipText: string) => string);
  /** Props for the remove button (a class, a `data-*` marker, a `title`); its `aria-label` wins over `removeLabel`. */
  removeProps?: Omit<Combobox$1.ChipRemove.Props, "children">;
}): import("react/jsx-runtime").JSX.Element;
/** The input inside the chips box: it takes the room the chips leave. Give it an `aria-label`, or a `Field.Label`. */
declare function ComboboxChipsInput({ className, ...props }: Combobox$1.Input.Props): import("react/jsx-runtime").JSX.Element;
/** The ref that anchors the popup to the chips box: `<ComboboxChips ref={anchor}>` and `<ComboboxContent anchor={anchor}>`. */
declare function useComboboxAnchor(): React.RefObject<HTMLDivElement | null>;
/** The matchers of one collator (`contains`, `startsWith`, `endsWith`, `exact`), for a list that filters `items` itself and hands them to the root's `filteredItems`. */
declare const useComboboxFilter: typeof Combobox$1.useFilter;
/** The items the root listed after filtering (groups when `items` are groups); call it inside the root. */
declare const useComboboxFilteredItems: typeof Autocomplete.useFilteredItems;
//#endregion
export { Combobox, ComboboxBackdrop, ComboboxChip, ComboboxChips, ComboboxChipsInput, ComboboxClear, ComboboxCollection, ComboboxContent, ComboboxEmpty, ComboboxGroup, ComboboxInput, ComboboxItem, ComboboxItemText, ComboboxLabel, ComboboxList, ComboboxRow, ComboboxSeparator, ComboboxStatus, ComboboxTrigger, ComboboxValue, useComboboxAnchor, useComboboxFilter, useComboboxFilteredItems };