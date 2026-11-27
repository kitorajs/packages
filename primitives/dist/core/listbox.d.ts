import { NavKey, NavMove, TextDirection, Typeahead, createTypeahead } from "./roving/nav.js";
//#region src/core/listbox.d.ts
/** Whether an item's value is the selected one. */
export type ItemEquality<Value> = (itemValue: Value, selectedValue: Value) => boolean;
/** `Object.is`: object values that are not the same reference need `isItemEqualToValue`. */
export declare const defaultItemEquality: ItemEquality<unknown>;
/** Compares with `comparer`, except that a missing (`null` or `undefined`) value only equals itself. */
export declare function compareItemEquality<Value>(itemValue: Value, selectedValue: Value, comparer: ItemEquality<Value>): boolean;
/** Whether any of `selectedValues` is `itemValue`. */
export declare function selectedValueIncludes<Value>(selectedValues: readonly Value[] | null | undefined, itemValue: Value, comparer: ItemEquality<Value>): boolean;
/** The index of the first item value that is `selectedValue`, or -1. Holes (an unregistered index) are skipped. */
export declare function findItemIndex<Value>(itemValues: readonly (Value | undefined)[] | null | undefined, selectedValue: Value, comparer: ItemEquality<Value>): number;
/** `selectedValues` without `itemValue`. */
export declare function removeItem<Value>(selectedValues: readonly Value[], itemValue: Value, comparer: ItemEquality<Value>): Value[];
/** A value as the text a form submits: a string as it is, nothing as `""`, anything else as JSON. */
export declare function serializeValue(value: unknown): string;
/** The text an item value shows: `itemToStringLabel`, else an object's `label` (then its `value`), else the serialised value. */
export declare function stringifyAsLabel(item: unknown, itemToStringLabel?: ((item: never) => string) | undefined): string;
/** The text a form submits for an item value: `itemToStringValue`, else the `value` of a `{ value, label }` object, else the serialised value. */
export declare function stringifyAsValue(item: unknown, itemToStringValue?: ((item: never) => string) | undefined): string;
/** One entry of `items`: the value an option carries and what it shows. */
export interface ListboxItem<Value = unknown, Label = unknown> {
  readonly value: Value;
  readonly label: Label;
  /** The item cannot be chosen: a typed character on a closed select skips it. */
  readonly disabled?: boolean;
}
/** A labelled group of entries (`Select.Group`). */
export interface ListboxGroup<Value = unknown, Label = unknown> {
  readonly value?: unknown;
  readonly items: readonly ListboxItem<Value, Label>[];
}
/** What `items` may be: a record from value to label, entries, or groups of entries. */
export type ListboxItems<Value = unknown, Label = unknown> = Readonly<Record<string, Label>> | readonly ListboxItem<Value, Label>[] | readonly ListboxGroup<Value, Label>[];
/** True for an array of groups (its first entry has `items`). */
export declare function isGroupedItems(items: readonly unknown[] | null | undefined): items is readonly ListboxGroup[];
/** The entries of an array `items`, groups flattened in order. */
export declare function flattenListboxItems<Value, Label>(items: readonly ListboxItem<Value, Label>[] | readonly ListboxGroup<Value, Label>[]): readonly ListboxItem<Value, Label>[];
/** True when `items` has an entry whose value is `null` or `undefined` and that has a label (the "no choice" option the placeholder is replaced by). */
export declare function hasNullItemLabel(items: ListboxItems | null | undefined): boolean;
/** True when a value counts as chosen: not `null` / `undefined`, not an empty selection, not an empty serialisation. */
export declare function hasSelectedValue(value: unknown, multiple: boolean, itemToStringValue?: ((item: never) => string) | undefined): boolean;
/**
 * What the trigger shows for `value`: `itemToStringLabel` first, an object's own `label`, then the label `items` gives it (a record by key, an
 * array by value), else the value as text. The label of an `items` entry may be any node, so the result is `unknown` here.
 */
export declare function resolveSelectedLabel(value: unknown, items: ListboxItems | null | undefined, itemToStringLabel?: ((item: never) => string) | undefined): unknown;
/** The labels of several values (a multiple select shows them joined), in order. */
export declare function resolveMultipleLabels(values: readonly unknown[], items: ListboxItems | null | undefined, itemToStringLabel?: ((item: never) => string) | undefined): unknown[];
/**
 * The value after an item is picked. A single list takes the item's value; a multiple list adds it, or removes it when it is already
 * selected. `selected` is the current value (an array for a multiple list).
 */
export declare function pickValue<Value>(selected: Value | readonly Value[] | null | undefined, itemValue: Value, options: {
  readonly multiple: boolean;
  readonly isSelected: boolean;
  readonly equal: ItemEquality<Value>;
}): Value | Value[];
/** Whether `itemValue` is selected in `selected` (a list value for a multiple list). */
export declare function isValueSelected<Value>(selected: Value | readonly Value[] | null | undefined, itemValue: Value, options: {
  readonly multiple: boolean;
  readonly equal: ItemEquality<Value>;
}): boolean;
/** The index (in registration order) a closed list starts its highlight on: the last selected item of a multiple list, the selected item of a single one, else -1. */
export declare function selectedIndexOf<Value>(itemValues: readonly (Value | undefined)[], selected: Value | readonly Value[] | null | undefined, options: {
  readonly multiple: boolean;
  readonly equal: ItemEquality<Value>;
}): number;
/** Where the highlight lands when a list opens: on the selected item, on an end, or nowhere (the popup holds focus and the next arrow key starts at an end). */
export type ListboxFocusOnOpen = "selected" | "first" | "last" | "none";
/** The arrow key on a closed select's trigger that opens it (APG select-only combobox: Alt+↓ and Alt+↑ open it as well). */
export declare function listboxTriggerKey(event: NavKey): "ArrowDown" | "ArrowUp" | null;
/**
 * Where the highlight lands on open. A selected item always (APG: the listbox opens on the selected option, and an aligned popup shows it over
 * the trigger); with none, the key that opened it says (↓ the first item, ↑ the last), Enter and Space open on the first, and a pointer opens
 * with nothing highlighted.
 */
export declare function listboxFocusOnOpen(facts: {
  readonly hasSelected: boolean;
  readonly key?: "ArrowDown" | "ArrowUp" | null;
  readonly method: "mouse" | "touch" | "pen" | "keyboard" | null;
}): ListboxFocusOnOpen;
/** What a key does in an open list. `move` goes through the roving maths; the rest are listbox rules. */
export type ListboxKeyCommand = {
  readonly kind: "move";
  readonly move: NavMove;
} |
/** Enter or Space on the highlighted item. */
{
  readonly kind: "activate";
  readonly key: "Enter" | "Space";
} |
/** Alt+↑ (APG): choose the highlighted item and close. */
{
  readonly kind: "commit";
};
/** What `listboxKeyCommand` needs besides the key: the text direction and whether Space activates. */
export interface ListboxKeyContext {
  readonly dir?: TextDirection;
  /** Whether Space activates (false while a typeahead search is in progress: a space is then a typed character). */
  readonly spaceActivates?: boolean;
}
/**
 * The command for `event` in an open list, or null when the list leaves the key alone (Tab and Escape are the layer's, a typed character is the
 * typeahead's). ↑ and ↓ move, Home and End jump to the ends, PageUp and PageDown jump a page (APG), Enter and Space activate.
 */
export declare function listboxKeyCommand(event: NavKey, context?: ListboxKeyContext): ListboxKeyCommand | null;
/** Options for `listboxMoveIndex`: the item count, wrapping and how disabled items are skipped. */
export interface ListboxMoveOptions {
  readonly count: number;
  /** Wrap from the last item to the first (default false: a select stops at its ends, as a native one does). */
  readonly loop?: boolean;
  /**
   * Loop through "nothing highlighted" instead: a move off the last item lands on -1 (the input), a move off the first item
   * too, and from -1 `next` lands on the first item and `prev` on the last (APG combobox: the input is part of the loop). Wins over `loop`.
   */
  readonly loopThroughNone?: boolean;
  readonly isDisabled?: (index: number) => boolean;
  /** Default `focusable`: a disabled item can be highlighted (Base UI) but not chosen; `skip` passes over it. */
  readonly disabled?: "skip" | "focusable";
  readonly pageSize?: number;
}
/**
 * The index a move lands on from `current` (-1: nothing highlighted), or null when it stays. With `loopThroughNone` -1 is also an answer:
 * "back to the input, nothing highlighted".
 */
export declare function listboxMoveIndex(move: NavMove, current: number, options: ListboxMoveOptions): number | null;
/** Options for `listboxGridMoveIndex`: a list laid out in rows of `columns` items. */
export interface ListboxGridMoveOptions extends ListboxMoveOptions {
  /** Items per row (the last row may be short). */
  readonly columns: number;
  /** PageUp and PageDown jump this many rows. */
  readonly pageRows?: number;
}
/**
 * The index a grid move (`left`, `right`, `up`, `down`, the page moves) lands on from `current` (-1: nothing highlighted), or null when it stays. Rows are `columns` items
 * wide; ← and → stop at a row's ends, ↑ and ↓ keep the column. With `loopThroughNone` ↑ off the first row and ↓ off the last row land on -1 (the input), and from -1 ↓
 * is the first item and ↑ the last.
 */
export declare function listboxGridMoveIndex(move: NavMove, current: number, options: ListboxGridMoveOptions): number | null;
/** One list's typeahead: `createTypeahead` of the roving maths, so every list searches the same way. */
export declare function createListboxTypeahead(options?: Parameters<typeof createTypeahead>[0]): Typeahead;
/** A press on a select's trigger let go over an item before this long (ms) is a click on the trigger, not a choice, when an item was already selected. */
export declare const LISTBOX_UNSELECTED_RELEASE_DELAY_MS = 200;
/** The same for the selected item itself, which the pointer rests on when the list opens aligned over the trigger. */
export declare const LISTBOX_SELECTED_RELEASE_DELAY_MS = 400;
/** What `releaseChooses` needs to tell a press-drag-release choice from a click on the trigger. */
export interface ListboxReleaseFacts {
  /** Milliseconds since the list opened. */
  readonly elapsed: number;
  /** The item under the pointer is the selected one. */
  readonly itemSelected: boolean;
  /** The list has a selected item at all (a trigger showing its placeholder has none). */
  readonly hasSelectedItem: boolean;
}
/**
 * Whether letting go of the pointer button over an item chooses it (press the trigger, drag onto an item, release). The release that ends the
 * click which opened the list must not choose what lies under it: the unselected items wait 200 ms and the selected one 400 ms (the pointer
 * is at rest on it when the popup opens aligned), and a list with no selected item waits 400 ms for all of them (Base UI's windows).
 */
export declare function releaseChooses(facts: ListboxReleaseFacts): boolean;
/** What `createListboxFilter` takes: `Intl.Collator`'s options and a locale. Defaults: `usage: "search"`, `sensitivity: "base"`, `ignorePunctuation: true`. */
export interface ListboxFilterOptions extends Intl.CollatorOptions {
  readonly locale?: Intl.LocalesArgument | undefined;
}
/** The matchers of one collator. Each takes an item, the query and `itemToString` (else the item's label as `stringifyAsLabel` reads it). An empty query matches everything. */
export interface ListboxFilter {
  /** The query appears anywhere in the item's text, compared by the collator (case, accents and punctuation as its sensitivity says). */
  contains<Value>(item: Value, query: string, itemToString?: (item: Value) => string): boolean;
  /** The item's text starts with the query. */
  startsWith<Value>(item: Value, query: string, itemToString?: (item: Value) => string): boolean;
  /** The item's text ends with the query. */
  endsWith<Value>(item: Value, query: string, itemToString?: (item: Value) => string): boolean;
  /** The item's text equals the query under the collator (Kitora's addition: "exact" in a filter list). */
  exact<Value>(item: Value, query: string, itemToString?: (item: Value) => string): boolean;
}
/**
 * The matchers `Combobox.useFilter` and `Autocomplete.useFilter` hand out: `Intl.Collator` comparison, so "cafe" finds "Café" and "ss" finds "straße"
 * where the locale says so. One collator per option set is created and kept.
 */
export declare function createListboxFilter(options?: ListboxFilterOptions): ListboxFilter;
/** A filter as a combobox takes it: does this item match the query. `itemToString` is the root's `itemToStringLabel`. */
export type ListboxItemFilter<Value = any> = (itemValue: Value, query: string, itemToString?: (itemValue: Value) => string) => boolean;
/** The default filter of a multiple combobox and an autocomplete: `contains` under the collator, over the item's label. A missing item matches nothing. */
export declare function createCollatorItemFilter(filter: ListboxFilter, itemToStringLabel?: ((item: never) => string) | undefined): (item: unknown, query: string) => boolean;
/**
 * The default filter of a single combobox: everything matches while the query is empty or is exactly the selected item's label (so reopening a filled
 * combobox shows the whole list, not just the chosen item), else `contains`.
 */
export declare function createSingleSelectionFilter(filter: ListboxFilter, itemToStringLabel: ((item: never) => string) | undefined, selectedValue: unknown): (item: unknown, query: string) => boolean;
/** The filter `Combobox.useFilter` returns: `multiple` filters by `contains` alone, a single one by the single-selection rule for `value`. */
export declare function createComboboxFilter(options: ListboxFilterOptions & {
  readonly multiple?: boolean | undefined;
  readonly value?: unknown;
}): ListboxFilter;
/**
 * Whether the filter is skipped: a single combobox that has not been typed in since it opened, whose input still reads exactly the selected item's label,
 * lists everything (the query is the chosen value, not a search).
 */
export declare function shouldBypassFiltering(facts: {
  readonly single: boolean;
  readonly queryChangedAfterOpen: boolean;
  readonly query: string;
  readonly selectedLabel: string;
  readonly filter: ListboxFilter;
}): boolean;
/** Options for `filterListboxItems`: the filter, how an item becomes a label and how many items to keep. */
export interface FilterListboxItemsOptions {
  /** Keeps the items that match; `null` keeps all. */
  readonly filter: ListboxItemFilter | null;
  readonly itemToStringLabel?: ((item: never) => string) | undefined;
  /** The most items kept, counted across groups; -1 (default) is no limit. */
  readonly limit?: number | undefined;
}
/** `items` kept by `query`: a flat array filtered, a group array filtered per group with empty groups dropped. An empty query keeps everything (up to `limit`). */
export declare function filterListboxItems<Item>(items: readonly Item[], query: string, options: FilterListboxItemsOptions): readonly Item[];
export declare function filterListboxItems(items: readonly ListboxGroup[], query: string, options: FilterListboxItemsOptions): readonly ListboxGroup[];
/** What a key does on a combobox's text input. */
export type ListboxInputCommand =
/** A closed list opens: ↓ or ↑, Alt+↓ (which only opens). `focus` says where the highlight lands. */
{
  readonly kind: "open";
  readonly focus: ListboxFocusOnOpen;
} |
/** An open list moves its highlight (`loopThroughNone` decides what happens past the ends). */
{
  readonly kind: "move";
  readonly move: NavMove;
} |
/** Enter with an item highlighted: choose it. */
{
  readonly kind: "choose";
} |
/** Enter with nothing highlighted: close the list and let the form submit. */
{
  readonly kind: "close";
};
/** What `listboxInputKeyCommand` needs besides the key: the list's open and highlight state. */
export interface ListboxInputKeyContext {
  readonly dir?: TextDirection;
  readonly open: boolean;
  /** An item is highlighted. */
  readonly highlighted: boolean;
  /** Where ↓ / ↑ on a closed input put the highlight: `"auto"` is a choosing combobox (the selected item, else the end the key points at), `"none"` a suggestion list that opens with nothing highlighted. */
  readonly highlightOnOpen: "auto" | "none";
  /** The list has a selected item (a single combobox with a value). */
  readonly hasSelected?: boolean;
  /** The items are laid out as a grid: ← and → move along a row (only while something is highlighted: with nothing the caret keeps them), ↑ and ↓ move by row. */
  readonly grid?: boolean;
}
/**
 * The command for `event` on a combobox input, or null when the input keeps the key (typing, the caret keys: Home and End stay the caret's, Escape is the
 * layer's, Tab leaves). ↓ and ↑ open a closed list and move through an open one, PageDown and PageUp jump a page, Enter chooses the highlighted item. Ctrl, Meta and
 * Shift keys are the input's; Alt+↓ opens without moving the highlight.
 */
export declare function listboxInputKeyCommand(event: NavKey, context: ListboxInputKeyContext): ListboxInputCommand | null;
/** What a key does on the input when the combobox has chips. `index` is the chip to focus (the last one's, from the input's start). */
export type ChipInputCommand = {
  readonly kind: "focus-chip";
  readonly index: number;
} |
/** Backspace on an empty input removes the last chip. */
{
  readonly kind: "remove-last";
};
/** What `chipInputKeyCommand` needs besides the key: how many chips there are and where the input's caret is. */
export interface ChipInputKeyContext {
  readonly dir?: TextDirection;
  readonly chipCount: number;
  /** The input's caret is before its first character (and nothing is selected). */
  readonly caretAtStart: boolean;
  readonly empty: boolean;
}
/** The chip command for `event` on the input: ← (→ in RTL) at the start of the text goes to the last chip, Backspace on an empty input removes it. */
export declare function chipInputKeyCommand(event: NavKey, context: ChipInputKeyContext): ChipInputCommand | null;
/** What a key does on a focused chip. `next` is the chip that gets focus after (null: the input). */
export type ChipCommand = {
  readonly kind: "focus";
  readonly index: number | null;
} |
/** Backspace or Delete: remove this chip, then focus `next`. */
{
  readonly kind: "remove";
  readonly next: number | null;
} |
/** ↓ or ↑: open the list, focus returns to the input. */
{
  readonly kind: "open";
} |
/** Enter, Space or a printable character: back to the input. */
{
  readonly kind: "to-input";
};
/** What `chipKeyCommand` needs besides the key: the focused chip, the chip count and the text direction. */
export interface ChipKeyContext {
  readonly dir?: TextDirection;
  readonly index: number;
  readonly count: number;
}
/** The chip that is focused after `index` of `count` chips is removed: the one that took its place, else the one before it, else the input (null). */
export declare function chipFocusAfterRemoval(index: number, count: number): number | null;
/**
 * The command for `event` on the chip at `context.index`: ← and → move between chips (mirrored in RTL), past either end focus returns to the input; Backspace and Delete
 * remove it; ↓ and ↑ open the list; Enter, Space and a printable character return to the input.
 */
export declare function chipKeyCommand(event: NavKey, context: ChipKeyContext): ChipCommand | null;
/** How an autocomplete lists and completes (Base UI's `Autocomplete.Root` `mode`). */
export type AutocompleteMode = "list" | "both" | "inline" | "none";
/**
 * What a mode means: `inline` is whether the input temporarily shows the highlighted item (inline completion), `filtered` whether the list is narrowed by what
 * was typed (`list` and `both`; `inline` and `none` list everything).
 */
export declare function autocompleteModeFlags(mode: AutocompleteMode): {
  readonly inline: boolean;
  readonly filtered: boolean;
};
/** The text the input shows for a highlighted item of an inline autocomplete: its label, or nothing when nothing is highlighted (the typed text comes back). */
export declare function inlineCompletionText(highlightedValue: unknown, itemToStringValue?: ((item: never) => string) | undefined): string;
//#endregion