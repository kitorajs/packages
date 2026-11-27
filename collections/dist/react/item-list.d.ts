import { SelectionMode } from "../core/selection.js";
import "../core/index.js";
import { VirtualListState } from "./virtual.js";
import { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { TextDirection } from "@kitora/keyboard/roving";
//#region src/react/item-list.d.ts
/** `toggle`: a click toggles the row (checkbox style). `replace`: a click makes the row the only selection (file-manager style). */
export declare const ITEM_LIST_SELECTION_BEHAVIORS: readonly ["toggle", "replace"];
/** How a click selects a row: `toggle` or `replace`. */
export type ItemListSelectionBehavior = (typeof ITEM_LIST_SELECTION_BEHAVIORS)[number];
/** Row height the virtual window counts in when neither `rowHeight` nor `estimateSize` is given (px). */
export declare const ITEM_LIST_ROW_HEIGHT = 56;
/** Options for `useItemList`. */
export interface UseItemListOptions<T> {
  /** The items, one per row. */
  readonly items: readonly T[];
  /** The unique key of an item, the selection value. Default `item.id`; an item without a string `id` needs this. */
  readonly getKey?: (item: T) => string;
  /** The row's text for typeahead. Default: the item when it is a string, else its `label`, else its key. */
  readonly getTextValue?: (item: T) => string;
  /** How rows select: not at all, one, or many. @default "none" */
  readonly selectionMode?: SelectionMode;
  /** Whether a click toggles the row or makes it the only selection. @default "toggle" */
  readonly selectionBehavior?: ItemListSelectionBehavior;
  /** Controlled selection (keys); leave undefined to let the hook keep its own, seeded by `defaultSelectedKeys`. */
  readonly selectedKeys?: readonly string[];
  /** Starting selection (keys) when uncontrolled. */
  readonly defaultSelectedKeys?: readonly string[];
  /** Called when the selection changes, with the selected keys. */
  readonly onSelectionChange?: (keys: string[]) => void;
  /** Keys that cannot be focused by arrow keys, selected or acted on (an item's own `disabled: true` counts too). */
  readonly disabledKeys?: Iterable<string>;
  /** Whether to keep at least one row selected: the last selected row cannot be deselected, and Escape does not clear. */
  readonly disallowEmptySelection?: boolean;
  /** Enter, or a double click, on a row. Without it Enter selects the row like a click. */
  readonly onAction?: (item: T, key: string) => void;
  /** Whether to mount only the rows in view (`aria-rowcount` / `aria-rowindex` then describe the whole list). */
  readonly virtual?: boolean;
  /** Fixed row height in px for the virtual window. @default 56 */
  readonly rowHeight?: number;
  /** Measured rows: the guess in px for a row before it is measured. Implies `virtual`. */
  readonly estimateSize?: (index: number) => number;
  /** Rows mounted above and below the viewport when virtual. @default 6 */
  readonly overscan?: number;
  /** PageUp / PageDown jump in rows. @default 10 */
  readonly pageSize?: number;
  /** Text direction for Left/Right; default the nearest `dir` attribute or the computed direction. */
  readonly dir?: TextDirection;
}
/** One row of the list: the item, its key and where it sits. */
export interface ItemListRowData<T> {
  readonly key: string;
  /** Position among all the rows (0-based); `aria-rowindex` is this plus one. */
  readonly index: number;
  readonly item: T;
  readonly textValue: string;
  /** Virtual window only: top of the row in px from the content's top. */
  readonly start?: number;
  /** Virtual window only: the row's height in px (the estimate until it is measured). */
  readonly size?: number;
}
/** What a renderer needs to draw a row. */
export interface ItemListRowState {
  /** The row's key. */
  readonly key: string;
  /** Position among all the rows (0-based). */
  readonly index: number;
  /** The row's text for typeahead. */
  readonly textValue: string;
  /** Whether the row is selected. */
  readonly selected: boolean;
  /** Whether the row is disabled. */
  readonly disabled: boolean;
  /** Whether the list is in multiple mode (a selection checkbox makes sense). */
  readonly multiple: boolean;
  /** The list's selection mode. */
  readonly selectionMode: SelectionMode;
}
/** Props for the scrolling `role="grid"` element (spread them, then add your own className / style). */
export interface ItemListRootAttributes {
  readonly ref: (element: HTMLDivElement | null) => void;
  readonly role: "grid";
  readonly "aria-multiselectable": true | undefined;
  readonly "aria-rowcount": number;
  readonly "data-selection-mode": SelectionMode;
  readonly "data-selection-behavior": ItemListSelectionBehavior;
  readonly onKeyDownCapture: (event: KeyboardEvent<HTMLElement>) => void;
  readonly onKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  readonly onKeyUp: () => void;
  readonly onFocus: (event: {
    readonly target: EventTarget;
  }) => void;
}
/** Props for one `role="row"` element. */
export interface ItemListRowAttributes {
  readonly role: "row";
  readonly "data-roving-item": "";
  readonly "data-index": number;
  readonly "data-key": string;
  readonly "data-selected": "" | undefined;
  readonly "data-disabled": "" | undefined;
  readonly "aria-selected": boolean | undefined;
  readonly "aria-disabled": true | undefined;
  readonly "aria-rowindex": number | undefined;
  readonly onClick: (event: MouseEvent<HTMLElement>) => void;
  readonly onDoubleClick: (event: MouseEvent<HTMLElement>) => void;
  readonly onPointerDown: (event: PointerEvent<HTMLElement>) => void;
}
/** What `useItemList` returns: the rows, the selection, prop getters and the imperative actions. */
export interface ItemListApi<T> {
  /** Every row. */
  readonly rows: readonly ItemListRowData<T>[];
  /** The rows to mount now: all of them, or the virtual window's slice (each with `start` and `size`). */
  readonly visibleRows: readonly ItemListRowData<T>[];
  readonly selected: ReadonlySet<string>;
  readonly selectionMode: SelectionMode;
  readonly selectionBehavior: ItemListSelectionBehavior;
  readonly virtual: boolean;
  /** True when rows are measured (`estimateSize` given). */
  readonly measured: boolean;
  /** Height of the virtual content in px (zero when not virtual). */
  readonly total: number;
  /** Ref for a row element in measured mode (a no-op for fixed rows). */
  readonly measureElement: VirtualListState["measureElement"];
  readonly rootProps: ItemListRootAttributes;
  readonly rowProps: (row: ItemListRowData<T>) => ItemListRowAttributes;
  readonly rowState: (row: ItemListRowData<T>) => ItemListRowState;
  /** Toggles one row's selection whatever the behaviour (what a selection checkbox does). */
  readonly toggleRow: (key: string) => void;
  /** Replaces the selection (goes through `onSelectionChange`). */
  readonly select: (keys: readonly string[]) => void;
  /** Scrolls row `index` into view (virtual) and does not move focus. */
  readonly scrollToIndex: VirtualListState["scrollToIndex"];
}
/** See the file header. */
export declare function useItemList<T>({ items, getKey, getTextValue, selectionMode, selectionBehavior, selectedKeys, defaultSelectedKeys, onSelectionChange, disabledKeys, disallowEmptySelection, onAction, virtual, rowHeight, estimateSize, overscan, pageSize, dir }: UseItemListOptions<T>): ItemListApi<T>;
//#endregion