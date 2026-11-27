import { CollectionItem, CollectionRow, ItemRow } from "../core/model.js";
import { PopupPositioner } from "../core/placement.js";
import "../core/index.js";
import { ReactNode } from "react";
import { LucideProps } from "lucide-react";
//#region src/ui/parts.d.ts
/** An item the styled components can draw: the core fields plus an icon, a second line and a shortcut. */
export interface DisplayItem<Self> extends CollectionItem<Self> {
  /** A glyph or image drawn before the label. */
  readonly icon?: ReactNode;
  /** A second, muted line of text after the label. */
  readonly description?: string;
  /** Right-aligned hint ("⌘K", a count, a price). */
  readonly hint?: string;
}
/** The default item type when a host has no extra fields of its own. */
export type Entry = DisplayItem<Entry>;
/** What a custom `renderItem` is told about the row it draws. */
export interface ItemState {
  /** Whether the row is selected. */
  readonly selected: boolean;
  /** Whether the row is disabled. */
  readonly disabled: boolean;
  /** The text typed in the field, for highlighting matches; empty when there is none. */
  readonly query: string;
}
/** What a glyph accepts: every lucide prop (size, strokeWidth, color, absoluteStrokeWidth, aria-*, className, …), as search's icons always took. */
export type GlyphProps = LucideProps;
/** A check mark glyph (14px, `aria-hidden`), the mark of a selected option. */
export declare const CheckIcon: ({ className, size, ...props }: GlyphProps) => import("react/jsx-runtime").JSX.Element;
/** A down chevron glyph (14px, `aria-hidden`), on a picker's closed control. */
export declare const ChevronDownIcon: ({ className, size, ...props }: GlyphProps) => import("react/jsx-runtime").JSX.Element;
/** A right chevron glyph (14px, `aria-hidden`), on a branch row or a submenu trigger. */
export declare const ChevronRightIcon: ({ className, size, ...props }: GlyphProps) => import("react/jsx-runtime").JSX.Element;
/** An × glyph (14px, `aria-hidden`), on clear and remove buttons. */
export declare const XIcon: ({ className, size, ...props }: GlyphProps) => import("react/jsx-runtime").JSX.Element;
/** A plus glyph (14px, `aria-hidden`), on "Create …" and action rows. */
export declare const PlusIcon: ({ className, size, ...props }: GlyphProps) => import("react/jsx-runtime").JSX.Element;
/** A magnifier glyph (14px, `aria-hidden`), in search fields. */
export declare const SearchIcon: ({ className, size, ...props }: GlyphProps) => import("react/jsx-runtime").JSX.Element;
/** A spinning loader glyph (14px, `aria-hidden`), on loading rows. */
export declare const SpinnerIcon: ({ className, size, ...props }: GlyphProps) => import("react/jsx-runtime").JSX.Element;
/** A checkbox square for multi-select rows and tree checkboxes. */
export declare function CheckBox({ state }: {
  /** What the square shows: a check, nothing, or a dash for `mixed`. */
  readonly state: "checked" | "unchecked" | "mixed";
}): import("react/jsx-runtime").JSX.Element;
/** The default inside of an option row: icon, label (highlighted), description, hint. */
export declare function ItemContent<T extends DisplayItem<T>>({ item, query }: {
  /** The item to draw. */
  readonly item: T;
  /** The text typed in the field; matches in the label are highlighted. */
  readonly query: string;
}): import("react/jsx-runtime").JSX.Element;
/** How a list marks selection: a trailing check (single) or a leading checkbox (multiple). */
export declare const SELECTION_MARKS: readonly ["check", "checkbox", "none"];
/** How a list marks selection: `check`, `checkbox` or `none`. */
export type SelectionMark = (typeof SELECTION_MARKS)[number];
export interface OptionListProps<T extends DisplayItem<T>> {
  /** Every row (headings and options) in document order. */
  readonly rows: readonly CollectionRow<T>[];
  /** Ids of the selected options. */
  readonly selected: ReadonlySet<string>;
  /** Prefix for option ids (`aria-activedescendant` points at them). */
  readonly idPrefix: string;
  /** The text typed in the field; matches in the labels are highlighted. */
  readonly query?: string;
  /** How a selected option is marked. */
  readonly mark?: SelectionMark;
  /** Draws an option's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
  /** Called when an option is clicked, with its row and whether Shift was held. */
  readonly onPick: (row: ItemRow<T>, event: {
    readonly shiftKey: boolean;
  }) => void;
  /** Called when the pointer moves over an option, with its row. */
  readonly onHover?: (row: ItemRow<T>) => void;
  /** Whether to wrap each section in `role="group"` (off for a virtual window, where rows are flat). @default true */
  readonly grouped?: boolean;
}
/**
 * The `data-index` of the option a click landed in, or null (a click on a heading, a separator or
 * the gap between rows). Lists put one click handler on a container instead of one per option: the
 * options never hold focus themselves (the field keeps it through `aria-activedescendant`, or the
 * list's roving tabindex moves it), so the keyboard path is the key handler that owns focus, and the
 * pointer path is this delegated click.
 */
export declare function optionIndexOf(target: EventTarget | null): number | null;
/**
 * The rows of a listbox: section groups with headings, then options. A click on an option is
 * handled once, on a layout-neutral (`display: contents`) presentational wrapper, so the
 * listbox's own layout and accessibility tree see the rows as direct children.
 */
export declare function OptionList<T extends DisplayItem<T>>({ rows, grouped, ...rest }: OptionListProps<T>): import("react/jsx-runtime").JSX.Element;
/** A status row inside a popup (loading, empty, error); not an option, so roving skips it. */
export declare function StatusRow({ children, tone }: {
  /** The row's text (and a spinner or a Retry button). */
  readonly children: ReactNode;
  /** The text colour: `muted`, or `error` for a failed load. @default "muted" */
  readonly tone?: "muted" | "error";
}): import("react/jsx-runtime").JSX.Element;
/** The parts of a popup picker (Select, Combobox, MultiSelect, TreeSelect, Cascader) a `classNames` map can style. */
export interface PickerClassNames {
  /** The closed control. */
  readonly field?: string;
  /** The fixed popup wrapper. */
  readonly popup?: string;
}
/** Popup state and seams every popup picker shares: controlled or uncontrolled `open`, the placement engine and per-part classes. */
export interface PopupPickerProps {
  /** Controlled open state; leave undefined to let the picker keep its own, seeded by `defaultOpen`. */
  readonly open?: boolean;
  /** Whether the popup starts open when uncontrolled. @default false */
  readonly defaultOpen?: boolean;
  /** Called when the popup opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** The popup placement engine. @default `placePopup` */
  readonly positioner?: PopupPositioner;
  /** Class names for the parts, by name. @default {} */
  readonly classNames?: PickerClassNames;
}
//#endregion