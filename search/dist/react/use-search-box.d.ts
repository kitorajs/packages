import { SearchHit, SearchSource } from "../core/search.js";
import { RecentSearches } from "./recent.js";
import { FocusEvent, KeyboardEvent, MouseEvent, RefObject } from "react";
//#region src/react/use-search-box.d.ts
/** Default rows per group before the rest are cut. */
export declare const DEFAULT_LIMIT_PER_GROUP = 5;
/** One row the arrow keys walk: a recent search, a hit, or the closing "See all results" row. `index` is its place in that walk. */
export type SearchBoxRow<T> = {
  readonly kind: "recent";
  readonly key: string;
  readonly index: number;
  readonly query: string;
} | {
  readonly kind: "hit";
  readonly key: string;
  readonly index: number;
  readonly hit: SearchHit<T>;
} | {
  readonly kind: "all";
  readonly key: string;
  readonly index: number;
  readonly query: string;
};
/** The row of one hit (`kind: "hit"`). */
export type SearchBoxHitRow<T> = Extract<SearchBoxRow<T>, {
  readonly kind: "hit";
}>;
/** A group of hit rows, in display order. `total` counts the hits before `limitPerGroup` cut them. */
export interface SearchBoxRowGroup<T> {
  readonly id: string;
  readonly total: number;
  readonly options: readonly SearchBoxHitRow<T>[];
}
/** Where the source is: nothing asked yet, waiting on a promise, answered, or failed. */
export type SearchBoxStatus = "idle" | "loading" | "ready" | "error";
/** Options of `useSearchBox`: the source, how hits group and what happens on select, submit and open. */
export interface UseSearchBoxOptions<T> {
  /** The data-source adapter: `localSearch(items, fields)` for an in-memory list, or your own (sync or async). */
  readonly search: SearchSource<T>;
  /** A stable, unique key per item, used for row keys and ids. */
  readonly getKey: (item: T) => string;
  /** Groups rows by type; omit for one flat list. */
  readonly groupOf?: (item: T) => string;
  /** Group ids in display order; unknown groups follow. */
  readonly groupOrder?: readonly string[];
  /**
   * Rows per group (a flat list shows twice that).
   * @default 5
   */
  readonly limitPerGroup?: number;
  /** Called when a hit is chosen (↵ or click), with its item and the current query. */
  readonly onSelect?: (item: T, query: string) => void;
  /** ↵ with no active row, or the "See all results" row; without it there is no such row. */
  readonly onSubmit?: (query: string) => void;
  /** Shown while the query is empty and fed on every select / submit. */
  readonly recent?: RecentSearches;
  /** Controlled query. */
  readonly query?: string;
  /**
   * The starting query when uncontrolled.
   * @default ""
   */
  readonly defaultQuery?: string;
  /** Called when the query changes, with the new text. */
  readonly onQueryChange?: (query: string) => void;
  /** Controlled open state (ignored by an inline box, which is always open). */
  readonly open?: boolean;
  /**
   * Whether the popover starts open when uncontrolled.
   * @default false
   */
  readonly defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new open state. */
  readonly onOpenChange?: (open: boolean) => void;
  /**
   * Inline: the list always shows under the input (a spotlight); popover: it opens on focus and closes on blur.
   * @default "popover"
   */
  readonly variant?: "popover" | "inline";
  /**
   * Milliseconds to wait after typing before asking the source. Worth ~150 for a server.
   * @default 0
   */
  readonly debounceMs?: number;
  /** A binding in `@kitora/keyboard`'s grammar ("/", "s", "Mod+Shift+F") that focuses the input from anywhere; a bare key never fires while typing in a field. */
  readonly shortcut?: string;
  /** Focus the input on mount (a spotlight opened on purpose). */
  readonly autoFocus?: boolean;
  /**
   * Accessible name of the input and list.
   * @default "Search"
   */
  readonly label?: string;
}
/** Props the parts spread onto their elements; exported so your own markup gets the same ARIA wiring. */
export interface SearchBoxInputProps {
  /** The input element, which the controller focuses (shortcut, clear, auto-focus). */
  readonly ref: RefObject<HTMLInputElement | null>;
  /** The input is an ARIA combobox. */
  readonly role: "combobox";
  /** The accessible name (the `label` option). */
  readonly "aria-label": string;
  /** Whether the list is showing. */
  readonly "aria-expanded": boolean;
  /** The id of the listbox. */
  readonly "aria-controls": string;
  /** The list suggests values for the input. */
  readonly "aria-autocomplete": "list";
  /** The id of the active option; focus stays in the input. */
  readonly "aria-activedescendant": string | undefined;
  /** Whether an async source is answering. */
  readonly "aria-busy": boolean;
  /** The current query. */
  readonly value: string;
  /** Spell checking stays off for search terms. */
  readonly spellCheck: false;
  /** Browser autofill stays off, so it does not cover the list. */
  readonly autoComplete: "off";
  /** Called when the text changes, with the event; sets the query. */
  readonly onChange: (event: {
    readonly target: {
      readonly value: string;
    };
  }) => void;
  /** Called when the input gains focus; opens the popover. */
  readonly onFocus: () => void;
  /** Called on each key press, with the event; moves the active row, chooses it or closes. */
  readonly onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}
/** Props an option row spreads onto its element: its ARIA wiring and pointer handlers. */
export interface SearchBoxOptionProps {
  /** The option's id, referenced by the input's `aria-activedescendant`. */
  readonly id: string;
  /** The row is an ARIA option. */
  readonly role: "option";
  /** Whether this row is the active one. */
  readonly "aria-selected": boolean;
  /** Present while this row is the active one, for styling. */
  readonly "data-active": true | undefined;
  /** What the row is: a recent search, a hit or the "See all results" row. */
  readonly "data-kind": SearchBoxRow<unknown>["kind"];
  /** Called on mouse down, with the event; keeps focus in the input. */
  readonly onMouseDown: (event: MouseEvent) => void;
  /** Called when the pointer moves over the row; makes it the active one. */
  readonly onMouseMove: () => void;
  /** Called when the row is clicked; chooses it. */
  readonly onClick: () => void;
}
/**
 * The part of the controller that does not depend on the item type: what the `SearchBox.*`
 * parts read from context. `SearchBoxController<T>` adds the typed rows.
 */
export interface SearchBoxState {
  /** The query as typed. */
  readonly query: string;
  /** The query without surrounding spaces; empty means "show recents". */
  readonly trimmed: string;
  /** Sets the query. */
  readonly setQuery: (query: string) => void;
  /** Whether the popover is open (always `true` for an inline box). */
  readonly open: boolean;
  /** Opens or closes the popover. */
  readonly setOpen: (open: boolean) => void;
  /** Whether the list should render now. */
  readonly showList: boolean;
  /** Where the source is: idle, loading, ready or failed. */
  readonly status: SearchBoxStatus;
  /** What the source threw or rejected with, while `status` is `"error"`. */
  readonly error: unknown;
  /** The active row's index in arrow-key order, or -1 for none. */
  readonly active: number;
  /** Makes the row at `index` the active one. */
  readonly setActive: (index: number) => void;
  /** Activates the row at `index`: a recent fills the query; a hit selects; "all" submits. */
  readonly choose: (index: number) => void;
  /** Empties the query and refocuses the input. */
  readonly clear: () => void;
  /** Whether the list pops over on focus or always shows inline. */
  readonly variant: "popover" | "inline";
  /** The accessible name of the input and list. */
  readonly label: string;
  /** The focus key's binding, if any. */
  readonly shortcut: string | undefined;
  /** The recent searches, if the box has them. */
  readonly recent: RecentSearches | undefined;
  /** Total hits for the trimmed query (before group limits). */
  readonly hitCount: number;
  /** The DOM ids of the list, the recent-group label and each option. */
  readonly ids: {
    readonly list: string;
    readonly recentLabel: string;
    readonly option: (index: number) => string;
  };
  /** Props for the root element: its blur handler (closes the popover) and state attributes. */
  readonly getRootProps: () => {
    readonly onBlur: (event: FocusEvent<HTMLElement>) => void;
    readonly "data-open": true | undefined;
    readonly "data-variant": string;
    readonly "data-status": SearchBoxStatus;
  };
  /** Props for the input element. */
  readonly getInputProps: () => SearchBoxInputProps;
  /** Props for the listbox element. */
  readonly getListProps: () => {
    readonly id: string;
    readonly role: "listbox";
    readonly "aria-label": string;
    readonly ref: RefObject<HTMLDivElement | null>;
  };
  /** Props for the option row at `index` in arrow-key order. */
  readonly getOptionProps: (index: number) => SearchBoxOptionProps;
}
/** What `useSearchBox` returns: the shared state plus the typed hits and rows. */
export interface SearchBoxController<T> extends SearchBoxState {
  readonly hits: readonly SearchHit<T>[];
  readonly groups: readonly SearchBoxRowGroup<T>[];
  /** Recent-search rows (only while the query is empty). */
  readonly recentOptions: readonly Extract<SearchBoxRow<T>, {
    readonly kind: "recent";
  }>[];
  /** The "See all results" row, when `onSubmit` is set and there is a query. */
  readonly allOption: Extract<SearchBoxRow<T>, {
    readonly kind: "all";
  }> | null;
  /** Every row in arrow-key order. */
  readonly options: readonly SearchBoxRow<T>[];
}
/** The search box's state machine; see the file header. */
export declare function useSearchBox<T>(options: UseSearchBoxOptions<T>): SearchBoxController<T>;
//#endregion