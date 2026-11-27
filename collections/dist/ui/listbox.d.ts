import { CollectionRow, ItemRow, Section } from "../core/model.js";
import "../core/index.js";
import { ListboxOptionState, UseListboxOptions } from "../react/listbox.js";
import "../react/index.js";
import { DisplayItem, Entry, ItemState } from "./parts.js";
import { CSSProperties, ReactNode } from "react";
//#region src/ui/listbox.d.ts
/** The listbox parts a `classNames` map can style. */
export interface ListboxClassNames {
  /** Class names for the scrolling `role="listbox"` element. */
  readonly root?: string;
  /** Class names for each section's `role="group"`. */
  readonly group?: string;
  /** Class names for each section heading. */
  readonly header?: string;
  /** Class names for the rule between sections. */
  readonly separator?: string;
  /** Class names for each option row. */
  readonly option?: string;
  /** Class names for the selection mark (check or checkbox). */
  readonly indicator?: string;
  /** Class names for the empty row. */
  readonly empty?: string;
}
/** What the root's render-prop child is handed. */
export interface ListboxRenderState<T extends DisplayItem<T>> {
  /** The rows to mount now (all of them, or the virtual window's slice). */
  readonly rows: readonly CollectionRow<T>[];
  /** The option rows only (the roving order). */
  readonly options: readonly ItemRow<T>[];
  /** Ids of the selected options. */
  readonly selected: ReadonlySet<string>;
}
export interface ListboxRootProps<T extends DisplayItem<T>> extends Omit<UseListboxOptions<T>, "rowHeight"> {
  /** Id of the `role="listbox"` element (what a trigger's `aria-controls` points at). */
  readonly id?: string;
  /** Accessible name of the listbox when there is no visible label. */
  readonly "aria-label"?: string;
  /** Id of the element that names the listbox. */
  readonly "aria-labelledby"?: string;
  /** Max height in px before the list scrolls (10 rows: 280). @default `ROW_HEIGHT * 10` */
  readonly height?: number;
  /** Row height in px the virtual window counts in (the kit's compact row). @default 28 */
  readonly rowHeight?: number;
  /** Class names for the listbox, after `classNames.root`. */
  readonly className?: string;
  /** Class names for the parts, by name. @default {} */
  readonly classNames?: ListboxClassNames;
  /** Inline style for the listbox, merged over its max height. */
  readonly style?: CSSProperties;
  /** The parts, or a function of the rows to draw (typed with your item type). */
  readonly children: ReactNode | ((state: ListboxRenderState<T>) => ReactNode);
}
/** The scrolling `role="listbox"` element; owns the state and hands it to the parts. */
declare function ListboxRoot<T extends DisplayItem<T> = Entry>({ id, height, rowHeight, className, classNames, style, children, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, ...options }: ListboxRootProps<T>): import("react/jsx-runtime").JSX.Element;
export interface ListboxGroupsProps<T extends DisplayItem<T>> {
  /** The rows to group, from the root's render argument. */
  readonly rows: readonly CollectionRow<T>[];
  /** Draws one option; usually a `<Listbox.Option row={row}>`. */
  readonly renderOption: (row: ItemRow<T>) => ReactNode;
  /** Draws a section heading's content (default its label). */
  readonly renderHeader?: (section: Section<T>) => ReactNode;
}
/** Wraps each section's options in `role="group"` with its heading and a separator (flat in a virtual window). */
declare function ListboxGroups<T extends DisplayItem<T>>({ rows, renderOption, renderHeader }: ListboxGroupsProps<T>): import("react/jsx-runtime").JSX.Element[];
export interface ListboxOptionPartProps<T extends DisplayItem<T>> {
  /** The option row this element draws. */
  readonly row: ItemRow<T>;
  /** Class names for the option, after `classNames.option`. */
  readonly className?: string;
  /** The option's content, or a function of its state. */
  readonly children: ReactNode | ((state: ListboxOptionState) => ReactNode);
}
/** One `role="option"` row with the roving, selection and `data-*` attributes. */
declare function ListboxOption<T extends DisplayItem<T>>({ row, className, children }: ListboxOptionPartProps<T>): import("react/jsx-runtime").JSX.Element;
/** The selection mark of the enclosing option: a trailing check (single) or a leading checkbox (multiple). */
declare function ListboxIndicator({ className }: {
  /** Class names for the mark, after `classNames.indicator`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** Shown only when the listbox has no options. */
declare function ListboxEmpty({ className, children }: {
  /** Class names for the row, after `classNames.empty`. */
  readonly className?: string;
  /** The message shown when there are no options. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
export interface ListboxProps<T extends DisplayItem<T>> extends Omit<ListboxRootProps<T>, "children"> {
  /** Draws an option's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
  /** Shown when there are no options; default a localised "No items". */
  readonly emptyText?: ReactNode;
}
/** The convenience preset: Root + Empty + Groups + Option (Indicator + `ItemContent`), nothing else. */
declare function ListboxPreset<T extends DisplayItem<T> = Entry>({ renderItem, emptyText: emptyTextProp, ...root }: ListboxProps<T>): import("react/jsx-runtime").JSX.Element;
/** `<Listbox …/>` is the preset; `Listbox.Root` / `.Groups` / `.Option` / `.Indicator` / `.Empty` are the parts it is built from. */
export declare const Listbox: typeof ListboxPreset & {
  Root: typeof ListboxRoot;
  Groups: typeof ListboxGroups;
  Option: typeof ListboxOption;
  Indicator: typeof ListboxIndicator;
  Empty: typeof ListboxEmpty;
};
//#endregion
export { ListboxEmpty, ListboxGroups, ListboxIndicator, ListboxOption, ListboxRoot };