import { SuggestionStore } from "./suggestion-store.js";
import { ReactNode } from "react";
//#region src/rich-text/suggestion-menu.d.ts
export interface SuggestionMenuProps<I> {
  /** The store from `createSuggestionStore` that drives the menu. */
  readonly store: SuggestionStore<I>;
  /** Accessible name of the listbox, e.g. `"Insert block"`. */
  readonly label: string;
  /** Returns a stable unique key for `item`. */
  readonly itemKey: (item: I) => string;
  /** Draws one row's content, with whether the row is highlighted. */
  readonly renderItem: (item: I, active: boolean) => ReactNode;
  /** Optional group heading shown above the first item of each group. */
  readonly groupOf?: (item: I) => string | undefined;
  /**
   * Shown when the query matches nothing.
   * @default "No matches"
   */
  readonly empty?: ReactNode;
  /** Extra classes for the menu popup. */
  readonly className?: string;
}
/** A type-ahead menu for one suggestion store. Renders nothing while closed. */
export declare function SuggestionMenu<I>({ store, label, itemKey, renderItem, groupOf, empty, className }: SuggestionMenuProps<I>): import("react/jsx-runtime").JSX.Element | null;
//#endregion