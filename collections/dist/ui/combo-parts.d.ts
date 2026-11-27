import { CollectionRow, ItemRow } from "../core/model.js";
import "../core/index.js";
import { DisplayItem, ItemState, SelectionMark, StatusRow } from "./parts.js";
import { VirtualListing } from "./virtual-options.js";
import { ReactNode } from "react";
//#region src/ui/combo-parts.d.ts
/** What the "Create …" row's entry in the primitives' `items` is, and the action row's: no item of a host's collection has either id. */
export declare const CREATE_VALUE = "\0collections:create";
/** What the action row's entry in the primitives' `items` is. */
export declare const ACTION_VALUE = "\0collections:action";
/**
 * The primitives' `items` for the rows the kit lists: the ids of the options, then the "Create …" row, then the action row (ids, like the values the items carry, so the root's
 * selected index, highlight and `onItemHighlighted` speak in the kit's ids), and `label`, the `itemToStringLabel` that gives an id its text.
 */
export declare function comboEntries<T extends DisplayItem<T>>(options: readonly ItemRow<T>[], create: boolean, action: boolean): {
  readonly ids: readonly string[];
  readonly label: (id: string) => string;
};
/** `ids` as a list that keeps its identity while its members stay the same (the primitives root compares the value by identity: a new array each render reads as a change). */
export declare function useStableIds(ids: readonly string[]): string[];
export interface ComboPopupProps {
  /** Max height of the list in px. */
  readonly popupHeight: number;
  /** The class of the popup wrapper (the positioner) and of the list. */
  readonly popupClassName?: string | undefined;
  /** Class names for the list. */
  readonly listClassName?: string | undefined;
  /** More class names for the list, after `listClassName`. */
  readonly className?: string | undefined;
  /** The list's accessible name (it is named like the input). */
  readonly labelledBy?: string | undefined;
  /** The list's accessible name as text, used when there is no `labelledBy`. */
  readonly label?: string | undefined;
  /** Whether the list is loading (`aria-busy`). @default false */
  readonly busy?: boolean;
  /** The element the popup is placed against, instead of the input group. */
  readonly anchor?: Element | null | undefined;
  /** The rows: options, the "Create …" and action rows, and the status box. */
  readonly children: ReactNode;
}
/** The anchored popup and its `role="listbox"`: placed against the input group (or `anchor`), as wide as it, in the overlay paint band. */
export declare function ComboPopup({ popupHeight, popupClassName, listClassName, className, labelledBy, label, busy, anchor, children }: ComboPopupProps): import("react/jsx-runtime").JSX.Element;
export interface ComboOptionsProps<T extends DisplayItem<T>> {
  /** Every row (headings and options) in document order. */
  readonly rows: readonly CollectionRow<T>[];
  /** Ids of the selected options. */
  readonly selected: ReadonlySet<string>;
  /** The text typed in the field; matches in the labels are highlighted. */
  readonly query: string;
  /** How a selected option is marked: a trailing check or a leading checkbox. */
  readonly mark: SelectionMark;
  /** Draws an option's content instead of its label, icon and description. */
  readonly renderItem?: ((item: T, state: ItemState) => ReactNode) | undefined;
  /** A virtualized root's window (only the rows in view are mounted); absent, every row is. */
  readonly virtual?: VirtualListing | undefined;
  /** How many options the list has (a window's options say where they sit: `aria-setsize`, `aria-posinset`). */
  readonly optionCount?: number | undefined;
}
/** The grouped options, matches highlighted. */
export declare function ComboOptions<T extends DisplayItem<T>>({ rows, selected, query, mark, renderItem, virtual, optionCount }: ComboOptionsProps<T>): import("react/jsx-runtime").JSX.Element;
export interface ComboExtraRowProps {
  /** Whether the row follows options (it gets a top margin then). */
  readonly afterOptions: boolean;
  /** Class names for the row. */
  readonly className?: string | undefined;
  /** The row's text. */
  readonly children: ReactNode;
}
/** The "Create …" option: after the matches, `data-create`. */
export declare function ComboCreateRow({ afterOptions, className, children }: ComboExtraRowProps): import("react/jsx-runtime").JSX.Element;
/** The action option: last in the list, busy while its `run` is pending. */
export declare function ComboActionRow({ afterOptions, busy, className, children }: ComboExtraRowProps & {
  /** Whether the action's `run` is pending: the row is disabled and shows a spinner. */
  readonly busy: boolean;
}): import("react/jsx-runtime").JSX.Element;
export interface ComboStatusBoxProps {
  /** The primitives list has no items at all (no options, no "Create …" row, no action row). */
  readonly listEmpty: boolean;
  /** Class names for the box. */
  readonly className?: string | undefined;
  /** The loading, error or "no matches" rows. */
  readonly children?: ReactNode;
}
/**
 * Holds the loading, error and "no matches" rows. While the list has no items it is the primitives' `Combobox.Empty`: it tells the root that the popup shows something
 * for an empty list, so Escape closes the popup and stops there (without it the root lets Escape reach a layer behind, on the assumption that the popup is hidden when
 * nothing matches). The rows are plain rows of the kit's list, not a live region (a status inside a listbox is not allowed), hence the role.
 */
export declare function ComboStatusBox({ listEmpty, className, children }: ComboStatusBoxProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion