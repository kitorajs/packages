import * as React from "react";
//#region src/search-input.d.ts
/** The default accessible names; pass `labels` to translate them. */
export declare const SEARCH_INPUT_LABELS: {
  /** The clear button's name. */
  readonly clear: "Clear search";
};
/** The search field's accessible names (`clear`); `labels` takes any of them. */
export type SearchInputLabels = { [K in keyof typeof SEARCH_INPUT_LABELS]: string; };
export interface SearchInputProps extends Omit<React.ComponentProps<'input'>, 'value' | 'defaultValue' | 'size'> {
  /** The controlled text; pair with `onValueChange`. */
  value?: string;
  /** The starting text when uncontrolled. */
  defaultValue?: string;
  /** Told the new text on every edit, on clear (the button or Escape) — controlled or not. */
  onValueChange?: (value: string) => void;
  /** Called after the text was cleared by the clear button or by Escape. */
  onClear?: () => void;
  /** Called with the current text when Enter is pressed (also runs the host's `onKeyDown`, which may `preventDefault` to stop it). */
  onSearch?: (value: string) => void;
  /** Whether to show a spinner in place of the search icon and set `aria-busy` on the input, e.g. while results load. @default false */
  loading?: boolean;
  /** A decorative shortcut hint shown while the field is empty (binding the key is the host's, e.g. @kitora/keyboard). */
  shortcut?: string;
  /** Whether to show the clear button while there is text. @default true */
  showClear?: boolean;
  /** Translations of the accessible names (default {@link SEARCH_INPUT_LABELS}). */
  labels?: Partial<SearchInputLabels>;
  /** Classes for the box around the icon, input and buttons (`className` goes to the input). */
  containerClassName?: string;
}
/** The `SearchInput` props an app sets once (`UIDefaultsProvider searchInput`); `labels` merges with the use's own. */
export type SearchInputDefaults = Partial<Pick<SearchInputProps, 'placeholder' | 'showClear' | 'labels'>>;
/**
 * A search field: icon, input, clear button and an optional shortcut hint. The input is the primitives' `Input`
 * (`Field.Control`), so inside a `Field` the label names it and the description, error and validity are wired as for
 * `Input`. The box keeps its own look (card fill, 13px text, 2px ring) rather than the `input` slot's, so every place
 * that uses it today renders the same pixels.
 *
 * Keys (as React Aria's SearchField): Escape clears a non-empty field and stops there (so a surrounding dialog or popover
 * stays open); on an empty field it does nothing and lets the key through, focus stays where it is. Enter calls
 * `onSearch(value)`. The text is controlled (`value` + `onValueChange`) or uncontrolled (`defaultValue`); the native
 * `onChange` still runs.
 */
declare function SearchInput(inProps: SearchInputProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { SearchInput };