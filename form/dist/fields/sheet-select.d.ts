import { ReactNode } from "react";
//#region src/fields/sheet-select.d.ts
/** One option of a {@link SheetSelect}: the stored value and what the list shows. */
export interface SheetSelectOption {
  value: string;
  label: ReactNode;
}
export interface SheetSelectProps {
  /** Id of the trigger button. */
  id: string;
  /** Id of the label element that names the trigger (`aria-labelledby`). */
  labelledBy?: string;
  /** The selected value; `undefined` shows the placeholder. */
  value: string | undefined;
  /** The options to list. */
  options: readonly SheetSelectOption[];
  /** Called when an option is chosen, with its value. */
  onChange: (value: string) => void;
  /** Heading of the sheet. */
  title: ReactNode;
  /** Shown on the trigger while nothing is selected. */
  placeholder?: ReactNode;
  /** Whether the trigger is disabled. */
  disabled?: boolean;
  /** Styles the trigger as invalid (`data-invalid`). A button cannot carry `aria-invalid`, so pass `describedBy` to announce the error. */
  invalid?: boolean;
  /** Id(s) of the error / description the trigger is described by (`aria-describedby`): how an invalid trigger tells assistive tech why. */
  describedBy?: string;
}
/**
 * Extras for a {@link SheetSelect} that is not a whole form field: a sub-control
 * with no visible label (`ariaLabel`), a trigger sized by its host (`className`,
 * e.g. a grid cell's `h-full w-full`), or an editor that mounts already open
 * and must hear the close (`defaultOpen` + `onOpenChange`, the editable grid).
 */
export interface SheetSelectExtras {
  /** Accessible name when there is no label element to point `labelledBy` at. */
  ariaLabel?: string;
  /** Classes merged onto the trigger (after the defaults, so they win). */
  className?: string;
  /**
   * Whether the sheet opens on mount.
   * @default false
   */
  defaultOpen?: boolean;
  /** Every open / close, including a close by choosing an option. */
  onOpenChange?: (open: boolean) => void;
}
/** Trigger + sheet listbox; the caller owns the field binding. */
export declare function SheetSelect({ id, labelledBy, value, options, onChange, title, placeholder, disabled, invalid, describedBy, ariaLabel, className, defaultOpen, onOpenChange }: SheetSelectProps & SheetSelectExtras): import("react/jsx-runtime").JSX.Element;
/** One option of a {@link SheetSearchSelect}; `group` puts it under a heading (consecutive equal groups share one). */
export interface SheetSearchOption extends SheetSelectOption {
  /** Text the search matches against (the label is a ReactNode). */
  text: string;
  group?: string;
}
export interface SheetSearchSelectProps extends Omit<SheetSelectProps, "options"> {
  /** The options to list and search. */
  options: readonly SheetSearchOption[];
  /** Placeholder of the search input inside the sheet. */
  searchPlaceholder: string;
  /** Shown when the search matches nothing. */
  emptyText: ReactNode;
  /** Most options rendered at once (the search narrows the rest). Default: all. */
  limit?: number;
}
/**
 * The phone surface of a typed combobox (H23 follow-up): a trigger that opens a
 * bottom sheet with a search input (focused, so the keyboard comes up) above a
 * filtered listbox. It is the primitives' `Combobox` in its `inline` form: ↑/↓
 * from the input move the highlight, typing filters and highlights the first
 * match, Enter picks it. Used by `ComboboxField` and `TimezoneField` below `md`;
 * the caller owns the binding, like {@link SheetSelect}.
 */
export declare function SheetSearchSelect({ id, labelledBy, value, options, onChange, title, placeholder, searchPlaceholder, emptyText, limit, disabled, invalid, describedBy }: SheetSearchSelectProps): import("react/jsx-runtime").JSX.Element;
//#endregion