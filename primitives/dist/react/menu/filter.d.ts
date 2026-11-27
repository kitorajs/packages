import { ListboxFilter, ListboxFilterOptions } from "../../core/listbox.js";
import { PartProps } from "../componentProps.js";
import { ChangeEventDetails } from "../eventDetails.js";
import { MenuFilterChangeReason } from "./filter-context.js";
import * as React from "react";
//#region src/react/menu/filter.d.ts
/** What `onValueChange` receives besides the text: why it changed, the event, and `cancel()`. */
export type MenuFilterChangeEventDetails = ChangeEventDetails<MenuFilterChangeReason>;
export interface MenuFilterProviderProps {
  /** The filter text (controlled). */
  value?: string | undefined;
  /** The starting text (uncontrolled). @default "" */
  defaultValue?: string | undefined;
  /** Called before the text changes; `details.reason` says why and `details.cancel()` keeps the old text. */
  onValueChange?: ((value: string, details: MenuFilterChangeEventDetails) => void) | undefined;
  /** Highlight the first match as the text changes (`true`), also with no text (`"always"`), or not (`false`). @default false */
  autoHighlight?: boolean | "always" | undefined;
  /** Whether an item's text matches the query; `null` shows every item (the host filters them). Default: `useFilter().contains`. */
  filter?: ((itemText: string, query: string) => boolean) | null | undefined;
  /** The locale of the default matcher. Default: the page's. */
  locale?: Intl.LocalesArgument | undefined;
  /** The `Menu.Root` (or `Menu.SubmenuRoot`) to make searchable. */
  children?: React.ReactNode;
}
/** Makes the `Menu.Root` (or `SubmenuRoot`) inside it searchable. Renders no element of its own. */
export declare function MenuFilterProvider(props: MenuFilterProviderProps): React.ReactElement;
export declare namespace MenuFilterProvider {
  var displayName: string;
}
export declare namespace MenuFilterProvider {
  type Props = MenuFilterProviderProps;
}
/** The matchers `Menu.FilterProvider` uses by default: `Intl.Collator` comparison (accent, case and punctuation insensitive). */
export declare function useMenuFilter(options?: ListboxFilterOptions): ListboxFilter;
export interface MenuInputState {
  /** The text typed so far. */
  value: string;
}
/** The filter input's props: an `<input>`'s own props (the filter owns its value) plus `render` and a state-aware `className` / `style`. */
export interface MenuInputProps extends Omit<PartProps<"input", MenuInputState>, "value" | "defaultValue" | "type"> {}
/** The filter's text box. Renders an `<input type="search">` above the menu's items. */
export declare function MenuInput(componentProps: MenuInputProps): React.ReactElement | null;
export declare namespace MenuInput {
  var displayName: string;
}
export declare namespace MenuInput {
  type Props = MenuInputProps;
  type State = MenuInputState;
}
/** The clear button's props: a `<button>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface MenuClearProps extends PartProps<"button", MenuInputState> {}
/** Clears the filter's text and returns focus to the input. Renders a `<button>`, only while there is text. */
export declare function MenuClear(componentProps: MenuClearProps): React.ReactElement | null;
export declare namespace MenuClear {
  var displayName: string;
}
export declare namespace MenuClear {
  type Props = MenuClearProps;
}
/** The empty message's props: a `<div>`'s own props plus `render` and a state-aware `className` / `style`. */
export interface MenuEmptyProps extends PartProps<"div", MenuInputState> {}
/** The message shown while no item matches. Renders a `<div role="status">` below the list, only while it is empty. */
export declare function MenuEmpty(componentProps: MenuEmptyProps): React.ReactElement | null;
export declare namespace MenuEmpty {
  var displayName: string;
}
export declare namespace MenuEmpty {
  type Props = MenuEmptyProps;
}
//#endregion
export type { MenuFilterChangeReason };