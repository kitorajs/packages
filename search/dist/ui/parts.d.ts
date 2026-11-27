//#region src/ui/parts.d.ts
/** One choice of a `MiniSelect`: the stored value and its label. */
export interface SelectOption {
  readonly value: string;
  readonly label: string;
  /** Shown but not pickable (skipped by arrows and typeahead). */
  readonly disabled?: boolean;
}
/**
 * A compact (h-7, 13px) single select: the collections `Select` preset with a string value.
 * Invariant: `value` is a plain string; the empty string means "nothing picked"
 * and shows `placeholder` (the collections root models that as `null`). The
 * field sizes to its content (`w-auto`) unless `className` sets a width, and
 * the popup is never narrower than 10rem so short triggers ("25") still list
 * readable labels.
 */
export declare function MiniSelect({ value, options, onChange, label, className, placeholder }: {
  /** The picked option's value; `""` for none. */
  readonly value: string;
  /** The choices, in display order. */
  readonly options: readonly SelectOption[];
  /** Called when an option is picked, with its value. */
  readonly onChange: (value: string) => void;
  /** The accessible name of the select. */
  readonly label: string;
  /** Classes merged onto the trigger; set a width here to stop it sizing to its content. */
  readonly className?: string;
  /** Shown in the trigger while `value` is `""`. */
  readonly placeholder?: string;
}): import("react/jsx-runtime").JSX.Element;
//#endregion