import * as React from "react";
//#region src/filter-bar.d.ts
/** One applied filter, drawn as a "label: value" chip. */
export interface FilterChip {
  /** Identifies the filter in `onRemove` and `onEdit`. */
  id: string;
  /** The filtered field's name ("Status"). */
  label: string;
  /** The filter's value as text ("open"). */
  value: string;
}
/** Every string the bar shows or announces. Pass any subset through `labels`; the rest stay English. */
export interface FilterBarLabels {
  /** The group's accessible name (an `aria-label` prop wins over it). */
  group: string;
  /** The add menu's trigger text. */
  add: string;
  /** The Clear all button's text. */
  clearAll: string;
  /** A chip's remove button's accessible name. */
  remove: (chip: FilterChip) => string;
  /** What the live region says about the number of applied filters. */
  count: (count: number) => string;
}
/** The bar's English strings, the defaults `labels` overrides. */
export declare const FILTER_BAR_LABELS: FilterBarLabels;
/** What `renderChip` gets besides the chip: the actions the default chip wires, for a custom chip to wire the same way. */
export interface FilterChipRenderHelpers {
  /** Removes this chip (calls `onRemove(id)` and keeps focus in the bar). */
  remove: () => void;
  /** Opens the caller's editor (`onEdit(id)`), when `onEdit` was given. */
  edit: (() => void) | undefined;
  /** The remove button's accessible name from `labels`. */
  removeLabel: string;
  /** The chip's position in `filters`. */
  index: number;
}
export interface FilterBarProps extends Omit<React.ComponentProps<'div'>, 'children'> {
  /** The applied filters, one chip each. */
  filters: FilterChip[];
  /** Called with a chip's id when its remove button is pressed or Delete / Backspace is pressed on it. */
  onRemove: (id: string) => void;
  /** Called when Clear all is pressed; without it there is no Clear all button. */
  onClear?: () => void;
  /** Available filter types to add. */
  available?: {
    id: string;
    label: string;
  }[];
  /** Called with a filter type's id when it is picked from the add menu; the add menu shows only with both `available` and this. */
  onAdd?: (id: string) => void;
  /** Makes each chip's text a button that calls this with the chip's id (open a value editor). */
  onEdit?: (id: string) => void;
  /** Draws a chip yourself. Delete / Backspace inside it still removes it; call `helpers.remove` from your own remove control. */
  renderChip?: (chip: FilterChip, helpers: FilterChipRenderHelpers) => React.ReactNode;
  /** Content pushed to the bar's end (a sort control, a result count). */
  trailing?: React.ReactNode;
  /** Override any of the bar's strings (see `FilterBarLabels`). */
  labels?: Partial<FilterBarLabels>;
}
/** The `FilterBar` props an app sets once (`UIDefaultsProvider filterBar`): every word, merged with the use's own `labels`. */
export type FilterBarDefaults = Partial<Pick<FilterBarProps, 'labels'>>;
/** The row of applied filter chips above a list, with keyboard removal, an add menu, Clear all, a trailing slot and a polite count announcement. */
declare function FilterBar(inProps: FilterBarProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { FilterBar };