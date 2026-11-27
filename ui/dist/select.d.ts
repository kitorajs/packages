import { Combobox, Select as Select$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/select.d.ts
type SelectRootProps<Value, Multiple extends boolean | undefined> = Select$1.Root.Props<Value, Multiple> & {
  /** A search box at the top of the popup filters the items as you type. Needs `items`. @default false */
  searchable?: boolean;
  /** With `searchable`: whether an item matches the query, given its label. Default: `contains`, under `Intl.Collator`. */
  filter?: ((itemValue: Value, query: string, itemToString?: (itemValue: Value) => string) => boolean) | null;
};
/** A select root: the value, the open state, the form name. Renders no element. */
declare function Select<Value, Multiple extends boolean | undefined = false>({ searchable, filter, ...props }: SelectRootProps<Value, Multiple>): import("react/jsx-runtime").JSX.Element;
/** A group of items in the list, padded; a searchable select hides a group the query empties. Put a `SelectLabel` first to name it. */
declare function SelectGroup({ className, ...props }: Select$1.Group.Props): import("react/jsx-runtime").JSX.Element;
/** The chosen value inside the trigger (its label, or the placeholder in muted text while nothing is chosen). */
declare function SelectValue({ className, ...props }: Select$1.Value.Props): import("react/jsx-runtime").JSX.Element;
type SelectTriggerSize = "sm" | "default" | "lg";
/**
 * The button that opens the popup: shows the chosen value and a chevron. `size="sm"` is the compact height, `size="lg"` the tall one. `loading` swaps
 * the chevron for a spinner and sets `aria-busy` while the options are on their way; the trigger still opens (it can show what is already there).
 */
declare function SelectTrigger({ className, size, loading, asChild, children, ...props }: Select$1.Trigger.Props & {
  /** The trigger height: `sm` compact, `default`, or `lg` tall. @default "default" */
  size?: SelectTriggerSize;
  /** Options are loading: a spinner in place of the chevron and `aria-busy="true"`. @default false */
  loading?: boolean;
  /** Whether to render the child element as the trigger, with the trigger's props merged onto it. */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** An overlay behind the popup (`backdrop` on `SelectContent` adds it). */
declare function SelectBackdrop({ className, ...props }: Select$1.Backdrop.Props): import("react/jsx-runtime").JSX.Element;
/** Extra props for a popup part (a class, a `style`, a `data-*` marker), for a kit that wraps `SelectContent`. */
type SelectPartProps = {
  readonly className?: string;
  readonly style?: React.CSSProperties;
} & {
  readonly [data: `data-${string}`]: string | undefined;
};
/**
 * The search box of a searchable select, as a part: put it as a direct child of `SelectContent` to replace the built-in one (always placed at the top
 * of the popup, above the list) with your own class, placeholder or input props. `className` is the box's; `inputClassName` the `<input>`'s. Its
 * placeholder and name default to `SelectContent`'s `searchPlaceholder` / `searchLabel`. In a select without `searchable` it renders nothing.
 */
declare function SelectSearch({ className, inputClassName, placeholder, "aria-label": ariaLabel, ...props }: Omit<Combobox.Input.Props, "className"> & {
  /** The search box's class (the row with the icon). */
  className?: string;
  /** The `<input>`'s class. */
  inputClassName?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/**
 * A select's popup: portal, positioner and the list in an animated menu-look panel, with scroll arrows, an optional backdrop,
 * a bottom sheet on small screens (`sheet`) and, for a searchable select, the search box and empty text.
 */
declare function SelectContent({ className, children, sheet, side, sideOffset, align, alignOffset, alignItemWithTrigger, container, backdrop, searchPlaceholder, searchLabel, emptyText, positionerProps, listProps, scrollArrows, ...props }: Select$1.Popup.Props & Pick<Select$1.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger"> & Pick<Select$1.Portal.Props, "container"> & {
  /** Draw an overlay behind the popup. @default false */
  backdrop?: boolean;
  /** A searchable select's search box placeholder. @default "Search…" */
  searchPlaceholder?: string;
  /** A searchable select's search box name for screen readers. @default "Search" */
  searchLabel?: string;
  /** What a searchable select shows while no item matches the query. @default "No results" */
  emptyText?: React.ReactNode;
  /** Extra props for the positioner (a class, a `style` with a host's z-index, a `data-*` marker), for a kit that wraps this part. */
  positionerProps?: Pick<Select$1.Positioner.Props, "className" | "style"> & {
    readonly [data: `data-${string}`]: string | undefined;
  };
  /** Extra props for the list (a class such as a taller `max-h-…`, a `style`, a `data-*` marker). */
  listProps?: SelectPartProps;
  /** The scroll arrows at the top and bottom of a list that overflows (hold the pointer on one to scroll). `false` drops them. @default true */
  scrollArrows?: boolean;
  /**
   * Draw the popup as a bottom sheet on small screens: `"mobile"` below 640px, or below a width in px. Above it nothing changes. Not for a
   * `searchable` select (its popup stays anchored). @default undefined (never)
   */
  sheet?: "mobile" | number;
}): import("react/jsx-runtime").JSX.Element;
/** A group's heading (a `Select.GroupLabel`). */
declare function SelectLabel({ className, ...props }: Select$1.GroupLabel.Props): import("react/jsx-runtime").JSX.Element;
/** One option in the list: its text and a check mark at the end while it is chosen. A searchable select drops an item the query filters out. */
declare function SelectItem({ className, children, ...props }: Select$1.Item.Props): import("react/jsx-runtime").JSX.Element | null;
/** A hairline between groups of items; hidden while a search query filters the list. */
declare function SelectSeparator({ className, ...props }: Select$1.Separator.Props): import("react/jsx-runtime").JSX.Element | null;
/** Shows while the list can scroll up; hold the pointer on it to scroll. */
declare function SelectScrollUpButton({ className, ...props }: React.ComponentProps<typeof Select$1.ScrollUpArrow>): import("react/jsx-runtime").JSX.Element;
/** Shows while the list can scroll down; hold the pointer on it to scroll. */
declare function SelectScrollDownButton({ className, ...props }: React.ComponentProps<typeof Select$1.ScrollDownArrow>): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Select, SelectBackdrop, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectScrollDownButton, SelectScrollUpButton, SelectSearch, SelectSeparator, SelectTrigger, SelectValue };