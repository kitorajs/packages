import * as React from "react";
//#region src/list-detail.d.ts
/**
 * The value of the overview entry (one compact row per item), as an address
 * may name it (`?item=all`).
 */
export declare const LIST_DETAIL_ALL = "all";
/** The default words; pass `labels` to translate them. */
export declare const LIST_DETAIL_LABELS: {
  /** The search box's placeholder; `{count}` is the number of items. */
  readonly search: "Search {count} items";
  /** The search box's accessible name. */
  readonly searchName: "Search the items";
  /** The select's accessible name (a narrow place). */
  readonly select: "Choose an item";
  /** Said when nothing matches; `{query}` is what was typed. */
  readonly noMatch: "No item matches “{query}”.";
};
/** The list's words (`search`, `searchName`, `select`, `noMatch`); `labels` takes any of them. */
export type ListDetailLabels = { [K in keyof typeof LIST_DETAIL_LABELS]: string; };
/** One item of the list. */
export interface ListDetailItem {
  /** Its value: what `value` and `onValueChange` carry. */
  id: string;
  /** Its name in the list and in the select. */
  label: string;
  /** A short second line under the name (what is wrong, what it holds). */
  description?: string;
  /** A state badge beside the name, outside the row's press area, so it may open its own popover. */
  badge?: React.ReactNode;
  /** The badge's word, added to the select's option on a narrow screen ("Failing"). */
  badgeText?: string;
  /** Something needs a look: the line under the name turns to the danger colour, and with no value the first such item is shown. */
  attention?: boolean;
  /** More words the search box looks in. */
  keywords?: string;
}
/**
 * Which item is shown: `value` when an item (or the overview, when there is
 * one) has it, else the first item that needs attention, else (`fallback`)
 * the overview or the first item. Undefined only with no item and no
 * overview.
 */
export declare function resolveListDetailValue(items: readonly ListDetailItem[], value: string | undefined, withOverview: boolean, fallback?: 'overview' | 'first'): string | undefined;
/** Whether an item matches the search text (its name, second line or keywords; case does not matter). */
export declare function listDetailMatches(item: ListDetailItem, search: string): boolean;
export interface ListDetailProps extends Omit<React.ComponentProps<'div'>, 'children' | 'defaultValue'> {
  /** The items, in the order the list shows them. */
  items: readonly ListDetailItem[];
  /** The item shown (controlled; keep it in the address so a link opens the same item). */
  value?: string;
  /** The item shown first when uncontrolled. */
  defaultValue?: string;
  /** Told the item chosen, controlled or not. */
  onValueChange?: (value: string) => void;
  /** The chosen item's content. */
  children: (item: ListDetailItem) => React.ReactNode;
  /** A heading above the list and beside the select (with its help, if any). */
  heading?: React.ReactNode;
  /** An "All …" entry first: its name, a second line, and the overview it shows (one compact row per item). */
  overview?: {
    label: string;
    description?: string;
    content: React.ReactNode;
  };
  /** With no `value` and nothing needing attention: show the overview (when there is one) or the first item. @default "overview" */
  fallback?: 'overview' | 'first';
  /** A search box above the list from this many items. @default 7 */
  searchFrom?: number;
  /** Draw every item's content and hide all but the chosen one (a form whose items each hold fields stays whole). @default false */
  keepMounted?: boolean;
  /** Translations of the words (default {@link LIST_DETAIL_LABELS}). */
  labels?: Partial<ListDetailLabels>;
}
/**
 * ListDetail — many items, one at a time, instead of one section per item
 * stacked down a page (a job's twenty tables, a login's thirty accounts).
 * Where there is room (the part measures its own width with a container
 * query, so it works inside a sheet), a list on the start side names every
 * item with its badge and a short second line, with a search box from
 * `searchFrom` items, sticky while the content scrolls; ↑ and ↓ move between
 * the items, Home and End to the first and last. In a narrow place the list
 * is a native select above the content. With no `value` the first item that
 * needs attention is shown, else the overview or the first item (`fallback`). A single
 * item is shown alone, without a list.
 */
declare function ListDetail({ items, value, defaultValue, onValueChange, children, heading, overview, fallback, searchFrom, keepMounted, labels, className, ...props }: ListDetailProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { ListDetail };