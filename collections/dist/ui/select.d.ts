import { CollectionNode, CollectionRow } from "../core/model.js";
import "../core/index.js";
import { DisplayItem, Entry, ItemState, PopupPickerProps } from "./parts.js";
import { VirtualizedOption } from "./virtual-options.js";
import { FocusEventHandler, ReactNode } from "react";
//#region src/ui/select.d.ts
/** The select parts a `classNames` map can style (adds to the shared field / popup pair). */
export interface SelectClassNames {
  /** Class names for the closed field. */
  readonly field?: string;
  /** Class names for the popup. */
  readonly popup?: string;
  /** Class names for the selected value in the field. */
  readonly value?: string;
  /** Class names for the placeholder in the field. */
  readonly placeholder?: string;
  /** Class names for the clear button. */
  readonly clear?: string;
  /** Class names for the chevron. */
  readonly icon?: string;
  /** Class names for the popup's `role="listbox"`. */
  readonly listbox?: string;
  /** Class names for the empty row. */
  readonly empty?: string;
}
export interface SelectRootProps<T extends DisplayItem<T>> extends Omit<PopupPickerProps, "classNames" | "positioner"> {
  /** The options and sections to choose from. */
  readonly items: readonly NoInfer<CollectionNode<T>>[];
  /** Controlled selected id (null for none); leave undefined to let the select keep its own, seeded by `defaultValue`. */
  readonly value?: string | null;
  /** The id selected at the start when uncontrolled. @default null */
  readonly defaultValue?: string | null;
  /** Called when the selection changes, with the id and the item (both null when cleared). */
  readonly onChange?: (id: string | null, item: T | null) => void;
  /** Text shown while nothing is selected; default a localised "Select…". */
  readonly placeholder?: string;
  /** Accessible name of the field when there is no visible label. */
  readonly "aria-label"?: string;
  /** Id of the element that names the field. */
  readonly "aria-labelledby"?: string;
  /** Help or error text ids for the field (a form field's description and message). */
  readonly "aria-describedby"?: string;
  /** The field's id (for a `<label htmlFor>`). */
  readonly id?: string;
  /** The form field name: a hidden input submits the chosen id under it. */
  readonly name?: string;
  /** Whether the field is disabled. @default false */
  readonly disabled?: boolean;
  /** Whether to draw the field as invalid (`aria-invalid`). @default false */
  readonly invalid?: boolean;
  /** Called when focus enters the field (the popup takes focus while it is open, so this fires on arriving and again on coming back). */
  readonly onFocus?: FocusEventHandler<HTMLDivElement>;
  /** Called when focus leaves the field (a form marks the field touched here). */
  readonly onBlur?: FocusEventHandler<HTMLDivElement>;
  /** Max height of the popup in px. @default 300 */
  readonly popupHeight?: number;
  /** Whether to lay the popup over the field so the chosen option sits on the value it replaces (off: the popup opens under the field). @default false */
  readonly alignItemWithTrigger?: boolean;
  /**
   * Mount only the options in view (a long list): `true`, or `{ rowHeight }` (every row is `rowHeight` px, default 28). The keys, typeahead and focus
   * still reach every option. The popup then opens under the field (`alignItemWithTrigger` is ignored). @default false
   */
  readonly virtualized?: VirtualizedOption;
  /** Class names for the parts, by name. @default {} */
  readonly classNames?: SelectClassNames;
  /** The parts, or a function of the rows and the selected item. */
  readonly children: ReactNode | ((state: SelectRenderState<T>) => ReactNode);
}
/** What the root's render-prop child is handed. */
export interface SelectRenderState<T extends DisplayItem<T>> {
  /** Every row (headings and options) in document order. */
  readonly rows: readonly CollectionRow<T>[];
  /** The selected item, or null. */
  readonly current: T | null;
  /** Whether the popup is open. */
  readonly open: boolean;
}
/** Owns the value and the open state, hands them to the primitives' `Select.Root`; renders no element of its own. */
declare function SelectRoot<T extends DisplayItem<T> = Entry>({ items, value, defaultValue, onChange, placeholder: placeholderProp, id, name, disabled, invalid, open: openProp, defaultOpen, onOpenChange, classNames, popupHeight, alignItemWithTrigger, virtualized, children, onFocus, onBlur, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy }: SelectRootProps<T>): import("react/jsx-runtime").JSX.Element;
/** The focusable `role="combobox"` field: ui's trigger drawn as a `<div>` (not a button), so `Select.Clear` may sit inside it. */
declare function SelectTrigger({ className, children }: {
  /** Class names for the field, after `classNames.field`. */
  readonly className?: string;
  /** What the field holds: usually `Select.Value`, `Select.Clear` and `Select.Icon`. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The selected item (custom `children`, or its icon and label) or the placeholder. */
declare function SelectValue({ className, children }: {
  /** Class names for the value, after `classNames.value`. */
  readonly className?: string;
  /** What to show for the selected item instead of its icon and label. */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** An × that clears the value; renders nothing while empty. */
declare function SelectClear({ className }: {
  /** Class names for the button, after `classNames.clear`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The chevron, turned while open. */
declare function SelectIcon({ className }: {
  /** Class names for the chevron, after `classNames.icon`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The anchored popup holding the `role="listbox"`: ui's popup (the `menu` slot), with the kit's height, stacking and focus bookkeeping. */
declare function SelectPopup({ className, children }: {
  /** Class names for the popup's list, after `classNames.listbox`. */
  readonly className?: string;
  /** What the popup holds: usually `Select.Empty` and `Select.Options`. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
export interface SelectOptionsProps<T extends DisplayItem<T>> {
  /** The rows to draw, from the root's render argument. */
  readonly rows: readonly CollectionRow<T>[];
  /** Draws an option's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
}
/** The grouped options with a trailing check on the selected one. */
declare function SelectOptions<T extends DisplayItem<T>>({ rows, renderItem }: SelectOptionsProps<T>): import("react/jsx-runtime").JSX.Element;
/** Shown only when there are no options. */
declare function SelectEmpty({ className, children }: {
  /** Class names for the row, after `classNames.empty`. */
  readonly className?: string;
  /** The message; default a localised "No options". */
  readonly children?: ReactNode;
}): import("react/jsx-runtime").JSX.Element | null;
export interface SelectProps<T extends DisplayItem<T>> extends Omit<SelectRootProps<T>, "children" | "classNames">, Omit<PopupPickerProps, "positioner"> {
  /** Whether to show an × that clears the value. @default false */
  readonly clearable?: boolean;
  /** Draws an option's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
  /** What the closed field shows for the selected item (default its icon and label). */
  readonly renderValue?: (item: T) => ReactNode;
  /** What the popup says when there are no options (default "No options"). */
  readonly emptyText?: ReactNode;
  /** Class names for the closed field. */
  readonly className?: string;
}
/** The convenience preset: Root + Trigger (Value, Clear, Icon) + Popup (Empty, Options), nothing else. */
declare function SelectPreset<T extends DisplayItem<T> = Entry>({ clearable, renderItem, renderValue, emptyText, className, ...root }: SelectProps<T>): import("react/jsx-runtime").JSX.Element;
/** `<Select …/>` is the preset; `Select.Root` / `.Trigger` / `.Value` / `.Clear` / `.Icon` / `.Popup` / `.Options` / `.Empty` are its parts. */
export declare const Select: typeof SelectPreset & {
  Root: typeof SelectRoot;
  Trigger: typeof SelectTrigger;
  Value: typeof SelectValue;
  Clear: typeof SelectClear;
  Icon: typeof SelectIcon;
  Popup: typeof SelectPopup;
  Options: typeof SelectOptions;
  Empty: typeof SelectEmpty;
};
//#endregion
export { SelectClear, SelectEmpty, SelectIcon, SelectOptions, SelectPopup, SelectRoot, SelectTrigger, SelectValue };