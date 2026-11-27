import { CollectionNode, CollectionRow, ItemRow } from "../core/model.js";
import { ItemMatcher } from "../core/filter.js";
import "../core/index.js";
import { ItemLoader, LoadStatus } from "../react/async.js";
import "../react/index.js";
import { DisplayItem } from "./parts.js";
//#region src/ui/combo-list.d.ts
/** Input to `useComboSource`: the static items or the loader, the query, and whether the query may be created. */
export interface ComboSourceOptions<T extends DisplayItem<T>> {
  /** The static items and sections, filtered by the query. */
  readonly items?: readonly NoInfer<CollectionNode<T>>[];
  /** Fetches the options for the query instead of filtering `items`. */
  readonly loadItems?: ItemLoader<T>;
  /** How a static item matches the query. @default `defaultMatch` */
  readonly match?: ItemMatcher<T>;
  /** The text typed in the field. */
  readonly query: string;
  /** Whether the popup is open; an async load runs only while it is. */
  readonly open: boolean;
  /** Whether a query that matches no option exactly may be created. */
  readonly creatable: boolean;
}
/** What `useComboSource` returns: the rows to draw, the load's state and whether the query can be created. */
export interface ComboSource<T extends DisplayItem<T>> {
  /** Every row (headers and options) in document order. */
  readonly rows: CollectionRow<T>[];
  /** The option rows only (the active-option order). */
  readonly options: ItemRow<T>[];
  /** Where the load is; always `ready` for static items. */
  readonly status: LoadStatus;
  /** The async load's error message, or null. */
  readonly error: string | null;
  /** Runs the async load again (the error row's Retry). */
  readonly retry: () => void;
  /** The query is non-empty and matches no option label exactly. */
  readonly canCreate: boolean;
}
/** Options for the current query; see the file header. */
export declare function useComboSource<T extends DisplayItem<T>>({ items, loadItems, match, query, open, creatable }: ComboSourceOptions<T>): ComboSource<T>;
//#endregion