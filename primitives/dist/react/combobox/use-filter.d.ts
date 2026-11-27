import { ListboxFilter, ListboxFilterOptions } from "../../core/listbox.js";
//#region src/react/combobox/use-filter.d.ts
/** Options for `useComboboxFilter`: the matcher options plus the combobox's selection, so a single combobox's chosen label lists everything. */
export interface UseComboboxFilterOptions extends ListboxFilterOptions {
  /** Whether the combobox is in multiple selection mode. @default false */
  multiple?: boolean | undefined;
  /** The combobox's current value (a single combobox lists every item while its input reads this value's label). */
  value?: unknown;
}
/** The matchers of one collator: `contains`, `startsWith`, `endsWith` and `exact`. Stable while the options are. */
export declare function useCoreFilter(options?: ListboxFilterOptions): ListboxFilter;
/** The filter for a Combobox: with `multiple`, plain `contains`; otherwise `contains` that lists everything while the query is the chosen item's label. */
export declare function useComboboxFilter(options?: UseComboboxFilterOptions): ListboxFilter;
/** The items the root listed after filtering and limiting (groups when `items` are groups). */
export declare function useFilteredItems<Item = any>(): readonly Item[];
//#endregion
export type { ListboxFilter as ComboboxFilter, ListboxFilterOptions as UseFilterOptions };