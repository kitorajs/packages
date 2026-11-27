import { CollectionItem, CollectionNode, CollectionRow, ItemRow } from "../core/model.js";
import { VirtualRange } from "../core/virtual.js";
import "../core/index.js";
import { KeyboardEvent } from "react";
//#region src/react/listbox.d.ts
/** How many options may be selected. */
export declare const LISTBOX_SELECTION_MODES: readonly ["single", "multiple"];
/** How many options may be selected: `single` or `multiple`. */
export type ListboxSelectionMode = (typeof LISTBOX_SELECTION_MODES)[number];
/** Options for `useListbox`. */
export interface UseListboxOptions<T extends CollectionItem<T>> {
  /** The items and sections to list. */
  readonly items: readonly NoInfer<CollectionNode<T>>[];
  /** How many options may be selected. @default "single" */
  readonly selectionMode?: ListboxSelectionMode;
  /** Controlled selection; leave undefined to let the hook keep its own, seeded by `defaultValue`. */
  readonly value?: readonly string[];
  /** Starting selection (ids) when uncontrolled. */
  readonly defaultValue?: readonly string[];
  /** Called when the selection changes, with the selected ids. */
  readonly onChange?: (ids: string[]) => void;
  /** Whether moving focus selects, in single mode (APG's "selection follows focus"). @default false */
  readonly selectionFollowsFocus?: boolean;
  /** Enter on an option; when given, Enter acts instead of selecting. */
  readonly onAction?: (item: T) => void;
  /** Whether to mount only the visible rows (rows are then flat: no group wrappers). */
  readonly virtual?: boolean;
  /** Fixed row height in px the virtual window counts in. */
  readonly rowHeight: number;
}
/** What an option is, for a renderer: drives `data-*` attributes and custom markup. */
export interface ListboxOptionState {
  /** Whether the option is selected. */
  readonly selected: boolean;
  /** Whether the option is disabled. */
  readonly disabled: boolean;
  /** Whether the listbox is in multiple mode. */
  readonly multiple: boolean;
}
/** Props for the scrolling root element (spread them, then add your own className / style). */
export interface ListboxRootAttributes {
  readonly ref: (element: HTMLDivElement | null) => void;
  readonly role: "listbox";
  readonly "aria-multiselectable": true | undefined;
  readonly "data-selection-mode": ListboxSelectionMode;
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
}
/** Props for one option element. */
export interface ListboxOptionAttributes {
  readonly role: "option";
  readonly id: string;
  readonly "data-roving-item": "";
  readonly "data-index": number;
  readonly "data-roving-label": string;
  readonly "data-selected": "" | undefined;
  readonly "data-disabled": "" | undefined;
  readonly "aria-selected": boolean;
  readonly "aria-disabled": true | undefined;
  readonly onClick: (event: {
    readonly shiftKey: boolean;
  }) => void;
}
/** What `useListbox` returns: the rows, the selection and prop getters for the root and each option. */
export interface ListboxApi<T extends CollectionItem<T>> {
  /** Every row (headers and items) in document order. */
  readonly rows: readonly CollectionRow<T>[];
  /** The rows to mount now: all of them, or the virtual window's slice. */
  readonly visibleRows: readonly CollectionRow<T>[];
  /** The item rows only (the roving order). */
  readonly options: readonly ItemRow<T>[];
  readonly selected: ReadonlySet<string>;
  readonly selectionMode: ListboxSelectionMode;
  readonly virtual: boolean;
  /** Spacer heights for the virtual window (zero when not virtual). */
  readonly range: VirtualRange;
  /** Prefix of every option id (`${idPrefix}-${index}`). */
  readonly idPrefix: string;
  readonly rootProps: ListboxRootAttributes;
  readonly optionProps: (row: ItemRow<T>) => ListboxOptionAttributes;
  readonly optionState: (row: ItemRow<T>) => ListboxOptionState;
  /** Replaces the selection (goes through `onChange`). */
  readonly select: (ids: readonly string[]) => void;
}
/** See the file header. */
export declare function useListbox<T extends CollectionItem<T>>({ items, selectionMode, value, defaultValue, onChange, selectionFollowsFocus, onAction, virtual, rowHeight }: UseListboxOptions<T>): ListboxApi<T>;
//#endregion