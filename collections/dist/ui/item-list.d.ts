import { ItemListRowData, ItemListRowState, UseItemListOptions } from "../react/item-list.js";
import "../react/index.js";
import { CSSProperties, ReactNode } from "react";
import { ItemProps } from "@kitora/ui/item";
//#region src/ui/item-list.d.ts
/** What the root's render-prop child is handed. */
export interface ItemListRenderState<T> {
  /** The rows to mount now (all of them, or the virtual window's slice). */
  readonly rows: readonly ItemListRowData<T>[];
  /** Keys of the selected rows. */
  readonly selected: ReadonlySet<string>;
  /** Whether there are no rows at all. */
  readonly empty: boolean;
  /** What a row is (selected, disabled, its position), for drawing it. */
  readonly rowState: (row: ItemListRowData<T>) => ItemListRowState;
}
/** The name of the list: one of the two is required (a grid with no name is announced as nothing). */
type ItemListName = {
  /** Accessible name of the list. */
  readonly "aria-label": string;
  /** Not allowed with `aria-label`. */
  readonly "aria-labelledby"?: never;
} | {
  /** Id of the element that names the list. */
  readonly "aria-labelledby": string;
  /** Not allowed with `aria-labelledby`. */
  readonly "aria-label"?: never;
};
interface ItemListBaseProps<T> extends UseItemListOptions<T> {
  /** Id of the `role="grid"` element. */
  readonly id?: string;
  /** Max height in px before a plain list scrolls; the viewport height of a virtual list (default 320). Unset: a plain list grows. */
  readonly height?: number;
  /** Class names for the `role="grid"` element. */
  readonly className?: string;
  /** Inline style for the `role="grid"` element, merged over its height. */
  readonly style?: CSSProperties;
}
export type ItemListRootProps<T> = ItemListBaseProps<T> & ItemListName & {
  /** The parts, or a function of the rows to draw (typed with your item type). */
  readonly children: ReactNode | ((state: ItemListRenderState<T>) => ReactNode);
};
/** The scrolling `role="grid"` element; owns the state and hands it to the parts. */
declare function ItemListRoot<T>({ id, height, className, style, children, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...options }: ItemListRootProps<T>): import("react/jsx-runtime").JSX.Element;
export interface ItemListRowProps<T> extends Pick<ItemProps, "variant" | "size"> {
  /** The row this element draws, from the root's render argument. */
  readonly row: ItemListRowData<T>;
  /** Class names for the `role="row"` element. */
  readonly className?: string;
  /** The row's content, as the children of an `Item`: `ItemMedia`, `ItemContent`, `ItemActions`, `ItemList.Checkbox`. */
  readonly children: ReactNode | ((state: ItemListRowState) => ReactNode);
}
/** One `role="row"` with one `role="gridcell"` holding an `Item`; the row is the focus stop and carries the roving and `data-*` attributes. */
declare function ItemListRow<T>({ row, className, variant, size, children }: ItemListRowProps<T>): import("react/jsx-runtime").JSX.Element;
/**
 * The selection checkbox of the enclosing row (multiple mode). It is a control of its own: it toggles this row and does
 * not also run the row's click, it is reached with Left/Right from the row, and its name is "Select {row text}".
 */
declare function ItemListCheckbox({ className }: {
  /** Class names for the checkbox. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Shown only when the list has no rows: a row with one cell, so the grid keeps a valid structure. */
declare function ItemListEmpty({ className, children }: {
  /** Class names for the cell that holds the message. */
  readonly className?: string;
  /** The message shown when there are no rows. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
export type ItemListProps<T> = ItemListBaseProps<T> & ItemListName & Pick<ItemProps, "variant" | "size"> & {
  /** The content of one row (what goes inside the `Item`). Default: the row's text as an `ItemTitle`. */
  readonly renderItem?: (item: T, state: ItemListRowState) => ReactNode;
  /** Draw the selection checkbox in multiple mode (default true). */
  readonly checkboxes?: boolean;
  /** What an empty list shows (default "No items"). */
  readonly renderEmptyState?: () => ReactNode;
  /** Class of every row. */
  readonly rowClassName?: string;
};
/** The convenience preset: Root + Empty + Row (Checkbox + your content), nothing else. */
declare function ItemListPreset<T>({ renderItem, checkboxes, renderEmptyState, rowClassName, variant, size, "aria-label": label, "aria-labelledby": labelledBy, ...root }: ItemListProps<T>): import("react/jsx-runtime").JSX.Element;
/** `<ItemList …/>` is the preset; `ItemList.Root` / `.Row` / `.Checkbox` / `.Empty` are the parts it is built from. */
export declare const ItemList: typeof ItemListPreset & {
  Root: typeof ItemListRoot;
  Row: typeof ItemListRow;
  Checkbox: typeof ItemListCheckbox;
  Empty: typeof ItemListEmpty;
};
//#endregion
export { ItemListCheckbox, ItemListEmpty, ItemListRoot, ItemListRow };