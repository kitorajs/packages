import { SearchBoxController, SearchBoxState, UseSearchBoxOptions } from "../react/use-search-box.js";
import "../react/index.js";
import { ReactNode } from "react";
//#region src/ui/search-box.d.ts
/** The controller the enclosing `SearchBox.Root` provides; throws outside one (a wiring mistake, not a runtime state). */
export declare function useSearchBoxContext(): SearchBoxState;
interface PartProps {
  /** Classes merged onto the part's element. */
  readonly className?: string;
  /** The part's content. */
  readonly children?: ReactNode;
}
/** Provides the controller to the parts and closes the popover when focus leaves it. `data-open`, `data-variant`, `data-status`. */
export declare function SearchBoxRoot<T>({ controller, className, children }: PartProps & {
  /** The `useSearchBox` controller the parts read. */
  readonly controller: SearchBoxController<T>;
}): import("react/jsx-runtime").JSX.Element;
/** The bordered field around the icon, input and trailing control. */
export declare function SearchBoxControl({ className, children }: PartProps): import("react/jsx-runtime").JSX.Element;
/** The combobox input. */
export declare function SearchBoxInput({ className, placeholder }: {
  /** Classes merged onto the input. */
  readonly className?: string;
  /**
   * The input's placeholder.
   * @default "Search…"
   */
  readonly placeholder?: string;
}): import("react/jsx-runtime").JSX.Element;
/** Clears the query; renders only while there is one. */
export declare function SearchBoxClear({ className }: {
  /** Classes merged onto the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The focus key's caps (the keyboard kit's `Kbd`), while the query is empty and there is a shortcut. */
export declare function SearchBoxShortcut({ className }: {
  /** Classes merged onto the key caps. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The dropdown (popover) or panel (inline); renders only while the list should show. */
export declare function SearchBoxPopup({ className, children }: PartProps): import("react/jsx-runtime").JSX.Element | null;
/** The listbox the options sit in. */
export declare function SearchBoxList({ className, children, maxHeight }: PartProps & {
  /**
   * Max height of the list in px; it scrolls past that.
   * @default 360
   */
  readonly maxHeight?: number;
}): import("react/jsx-runtime").JSX.Element;
/** A labelled group of options. `count` shows after the label; `action` sits at the end of the heading row. */
export declare function SearchBoxGroup({ label, count, action, className, labelClassName, children }: PartProps & {
  /** The group's heading; without it the group has no heading row and is named "Results". */
  readonly label?: ReactNode;
  /** A count shown after the label. */
  readonly count?: number;
  /** Content at the end of the heading row (a "Clear" button). */
  readonly action?: ReactNode;
  /** Classes merged onto the heading row. */
  readonly labelClassName?: string;
}): import("react/jsx-runtime").JSX.Element;
/** One option row, at `index` in the controller's arrow-key order. `data-active` while highlighted, `data-kind`. */
export declare function SearchBoxOption({ index, className, children }: PartProps & {
  /** The row's index in the controller's arrow-key order (`option.index`). */
  readonly index: number;
}): import("react/jsx-runtime").JSX.Element;
/** A centred message row (no results, type to search). */
export declare function SearchBoxEmpty({ className, children }: PartProps): import("react/jsx-runtime").JSX.Element;
/** "Searching…" while an async source is answering, the error when it failed; nothing otherwise. */
export declare function SearchBoxStatusRow({ className, loading, failed }: {
  /** Classes merged onto the row. */
  readonly className?: string;
  /**
   * Shown while an async source is answering.
   * @default "Searching…"
   */
  readonly loading?: ReactNode;
  /**
   * Shown when the source failed.
   * @default "Search failed. Try again."
   */
  readonly failed?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
/** The key hints under the list. */
export declare function SearchBoxFooter({ className, children }: PartProps): import("react/jsx-runtime").JSX.Element;
/** A result group's label (and optional icon), in display order. */
export interface SearchGroupMeta {
  readonly id: string;
  readonly label: string;
  readonly icon?: ReactNode;
}
/** Per-part class names for the preset; each is merged after the part's own classes. */
export type SearchBoxClassNames = Partial<Record<"root" | "control" | "input" | "popup" | "list" | "group" | "groupLabel" | "option" | "empty" | "footer", string>>;
/** What a custom row renderer gets. */
export interface SearchBoxItemState {
  /** The trimmed query, for highlighting matches. */
  readonly query: string;
  /** Whether the row is the active one. */
  readonly active: boolean;
  /** The row's group label and icon, if its group is listed in `groups`. */
  readonly group: SearchGroupMeta | undefined;
}
/** Props of the styled `SearchBox`: the `useSearchBox` options (with `groups` in place of `groupOrder`) plus how rows draw. */
export interface SearchBoxProps<T> extends Omit<UseSearchBoxOptions<T>, "groupOrder"> {
  /** A hit's title, highlighted against the query. */
  readonly getLabel: (item: T) => string;
  /** A hit's secondary text after the title, highlighted too. */
  readonly getDescription?: (item: T) => string | undefined;
  /** A hit's leading icon; the group's icon when omitted. */
  readonly getIcon?: (item: T) => ReactNode;
  /** A trailing hint per row (a date, a path, a shortcut). */
  readonly getMeta?: (item: T) => ReactNode;
  /** Group labels and order; groups not listed show after, under their id. */
  readonly groups?: readonly SearchGroupMeta[];
  /** The input's placeholder; the input's own default when omitted. */
  readonly placeholder?: string;
  /** Classes merged onto the root element. */
  readonly className?: string;
  /** Classes per part, each merged after the part's own. */
  readonly classNames?: SearchBoxClassNames;
  /**
   * Max height of the list in px.
   * @default 360
   */
  readonly listHeight?: number;
  /** Replaces a hit row's content (the row element, its ARIA and keyboard wiring stay). */
  readonly renderItem?: (item: T, state: SearchBoxItemState) => ReactNode;
  /** Replaces the "No results" message. */
  readonly renderEmpty?: (query: string) => ReactNode;
  /** Replaces the key-hint footer; `false` hides it. */
  readonly footer?: ReactNode | false;
}
/** The styled search box: `useSearchBox` drawn with the public parts. */
declare function SearchBoxPreset<T>(props: SearchBoxProps<T>): import("react/jsx-runtime").JSX.Element;
/** The styled search box, with its parts as statics (`SearchBox.Root`, `SearchBox.Input`, …) to compose your own. */
export declare const SearchBox: typeof SearchBoxPreset & {
  Root: typeof SearchBoxRoot;
  Control: typeof SearchBoxControl;
  Input: typeof SearchBoxInput;
  Clear: typeof SearchBoxClear;
  Shortcut: typeof SearchBoxShortcut;
  Popup: typeof SearchBoxPopup;
  List: typeof SearchBoxList;
  Group: typeof SearchBoxGroup;
  Option: typeof SearchBoxOption;
  Empty: typeof SearchBoxEmpty;
  Status: typeof SearchBoxStatusRow;
  Footer: typeof SearchBoxFooter;
};
//#endregion
export {};