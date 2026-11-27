import { CollectionNode, CollectionRow } from "../core/model.js";
import { ItemMatcher } from "../core/filter.js";
import "../core/index.js";
import { ItemLoader } from "../react/async.js";
import "../react/index.js";
import { DisplayItem, Entry, ItemState, PopupPickerProps } from "./parts.js";
import { VirtualizedOption } from "./virtual-options.js";
import { ComboboxMessages } from "./combobox-messages.js";
import { FocusEventHandler, ReactNode } from "react";
//#region src/ui/combobox.d.ts
/** The combobox parts a `classNames` map can style. */
export interface ComboboxClassNames {
  /** Class names for the control box around the input. */
  readonly field?: string;
  /** Class names for the popup. */
  readonly popup?: string;
  /** Class names for the text input. */
  readonly input?: string;
  /** Class names for the popup's `role="listbox"`. */
  readonly listbox?: string;
  /** Class names for the loading, error and empty rows. */
  readonly status?: string;
  /** Class names for the "Create …" row. */
  readonly create?: string;
  /** Class names for the `action` row. */
  readonly action?: string;
}
/** The extra option `action` adds after the matches. */
export interface ComboboxActionOption<T> {
  /** The option's text. */
  readonly label: ReactNode;
  /** Resolves the item to select (it is remembered so its label shows), or null to select nothing. */
  readonly run: () => T | null | Promise<T | null>;
}
export interface ComboboxRootProps<T extends DisplayItem<T>> extends Omit<PopupPickerProps, "classNames" | "positioner"> {
  /** Static options, filtered by the query. */
  readonly items?: readonly NoInfer<CollectionNode<T>>[];
  /** Async options for a query (replaces `items`). */
  readonly loadItems?: ItemLoader<T>;
  /** How a static option matches the query; default the label and keywords. */
  readonly match?: ItemMatcher<T>;
  /** Controlled selected id (null for none); leave undefined to let the combobox keep its own, seeded by `defaultValue`. */
  readonly value?: string | null;
  /** The id selected at the start when uncontrolled. @default null */
  readonly defaultValue?: string | null;
  /** Called when the selection changes, with the id and the item (both null when cleared). */
  readonly onChange?: (id: string | null, item: T | null) => void;
  /** Creates an item from the typed text; the result is selected. */
  readonly onCreate?: (label: string) => T | Promise<T>;
  /**
   * Whether the typed text is itself a value: `onChange(text, null)` on every keystroke, or the item's id
   * when the text equals its label exactly; a `value` that is no item id shows as text.
   * @default false
   */
  readonly freeText?: boolean;
  /** One more option after the matches (and "Create …"), always shown while the popup is open. */
  readonly action?: ComboboxActionOption<T>;
  /** Single-key overrides of the `collections-combobox` catalog (an `I18nProvider` translates the rest). */
  readonly messages?: Partial<ComboboxMessages>;
  /** Text shown in the empty input; default the catalog's `placeholder`. */
  readonly placeholder?: string;
  /** Accessible name of the input when there is no visible label. */
  readonly "aria-label"?: string;
  /** Id of the element that names the input. */
  readonly "aria-labelledby"?: string;
  /** Help or error text ids for the input (a form field's description and message). */
  readonly "aria-describedby"?: string;
  /** The input's id (for a `<label htmlFor>`). */
  readonly id?: string;
  /**
   * Form field name: a hidden input posts the value (the picked item's id, or the typed text with
   * `freeText`; empty while nothing is picked) under it, so the combobox submits with a native form.
   * The visible input has no name, so the label text is never posted. Disabled posts nothing.
   */
  readonly name?: string;
  /** Whether the combobox is disabled. @default false */
  readonly disabled?: boolean;
  /** Whether to draw the field as invalid (`aria-invalid`). @default false */
  readonly invalid?: boolean;
  /** Called when focus enters the input. */
  readonly onFocus?: FocusEventHandler<HTMLInputElement>;
  /** Called when focus leaves the input, after the popup closed (a form marks the field touched here). */
  readonly onBlur?: FocusEventHandler<HTMLInputElement>;
  /** Accessible name of the chevron button per state (default the catalog's `hideOptions` / `showOptions`); wins over the catalog. */
  readonly toggleLabel?: (open: boolean) => string;
  /** Whether Escape on a closed, filled field clears it, and the × shows. @default true */
  readonly clearable?: boolean;
  /** Max height of the popup list in px. @default 300 */
  readonly popupHeight?: number;
  /**
   * Mount only the options in view (a long list): `true`, or `{ rowHeight }` (every row is `rowHeight` px, default 28). The keys, the highlight
   * and `aria-activedescendant` still reach every option. @default false
   */
  readonly virtualized?: VirtualizedOption;
  /** Class names for the parts, by name. @default {} */
  readonly classNames?: ComboboxClassNames;
  /** The parts, or a function of the rows, the selected item and the query. */
  readonly children: ReactNode | ((state: ComboboxRenderState<T>) => ReactNode);
}
/** What the root's render-prop child is handed. */
export interface ComboboxRenderState<T extends DisplayItem<T>> {
  /** The options for the current query. */
  readonly rows: readonly CollectionRow<T>[];
  /** The selected item, or null. */
  readonly current: T | null;
  /** The query being typed (empty while not editing). */
  readonly query: string;
  /** Whether the popup is open. */
  readonly open: boolean;
}
/** Owns the value, the query, the open state and the option source; hands them to the primitives' `Combobox.Root`; renders no element of its own. */
declare function ComboboxRoot<T extends DisplayItem<T> = Entry>({ items, loadItems, match, value, defaultValue, onChange, onCreate, freeText, action, messages: localMessages, placeholder, id, name, disabled, invalid, clearable, open: openProp, defaultOpen, onOpenChange, classNames, popupHeight, virtualized, children, onFocus, onBlur, toggleLabel, "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy }: ComboboxRootProps<T>): import("react/jsx-runtime").JSX.Element;
/** The control box around the input (`role="group"`); a press anywhere in it focuses the input, which Tab reaches directly. */
declare function ComboboxField({ className, children }: {
  /** Class names for the box, after `classNames.field`. */
  readonly className?: string;
  /** What the box holds: usually the leading icon, input, spinner, clear and toggle parts. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The selected item's icon while not editing, else a search glyph. */
declare function ComboboxLeadingIcon({ className }: {
  /** Class names for the icon. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** The `role="combobox"` text input; DOM focus stays here while the popup is open. */
declare function ComboboxInput({ className }: {
  /** Class names for the input, after `classNames.input`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/** A spinner while an async search runs with the popup open. */
declare function ComboboxSpinner({ className }: {
  /** Class names for the spinner. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** An × that clears the value (only when `clearable`, filled and not editing). */
declare function ComboboxClear({ className }: {
  /** Class names for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The chevron button that opens or closes the popup without taking focus from the input. */
declare function ComboboxToggle({ className }: {
  /** Class names for the button. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The anchored popup holding the `role="listbox"`. Focus stays in the input (arrows and Enter there drive the list), and a press on the popup keeps it there. The listbox is
 * named like the input: the same labelledby ids (they win over aria-label, as on the input), else its aria-label, else the text of a `<label htmlFor={id}>` (axe
 * `aria-input-field-name` wants every open listbox named).
 */
declare function ComboboxPopup({ className, children }: {
  /** Class names for the popup's list, after `classNames.listbox`. */
  readonly className?: string;
  /** What the popup holds: usually the status, options, create and action parts. */
  readonly children: ReactNode;
}): import("react/jsx-runtime").JSX.Element;
/** The loading, error (with Retry) and empty rows; not options, so the list model skips them. */
declare function ComboboxStatus({ emptyText, className }: {
  /** Shown when no option matches; default the catalog's `empty` text. */
  readonly emptyText?: ReactNode;
  /** Class names for the rows' box, after `classNames.status`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element;
export interface ComboboxOptionsProps<T extends DisplayItem<T>> {
  /** The rows to draw, from the root's render argument. */
  readonly rows: readonly CollectionRow<T>[];
  /** Draws an option's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
}
/** The grouped options, matches highlighted, a trailing check on the selected one. */
declare function ComboboxOptions<T extends DisplayItem<T>>({ rows, renderItem }: ComboboxOptionsProps<T>): import("react/jsx-runtime").JSX.Element;
/** The "Create …" option after the matches (only with `onCreate` and a query that matches no label exactly). */
declare function ComboboxCreate({ label, className }: {
  /** The row's text for a query; default the catalog's `create` text. */
  readonly label?: (query: string) => ReactNode;
  /** Class names for the row, after `classNames.create`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
/** The `action` option, last in the list (only with `action`); busy while its `run` is pending. */
declare function ComboboxAction({ className }: {
  /** Class names for the row, after `classNames.action`. */
  readonly className?: string;
}): import("react/jsx-runtime").JSX.Element | null;
export interface ComboboxProps<T extends DisplayItem<T>> extends Omit<ComboboxRootProps<T>, "children" | "classNames">, Omit<PopupPickerProps, "positioner"> {
  /** The "Create …" row's text for a query; default the catalog's `create` text. */
  readonly createLabel?: (query: string) => ReactNode;
  /** Shown when no option matches; default the catalog's `empty` text. */
  readonly emptyText?: ReactNode;
  /** Draws an option's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
  /** Class names for the control box, after `classNames.field`. */
  readonly className?: string;
}
/** The convenience preset: Root + Field (LeadingIcon, Input, Spinner, Clear, Toggle) + Popup (Status, Options, Create, Action), nothing else. */
declare function ComboboxPreset<T extends DisplayItem<T> = Entry>({ createLabel, emptyText, renderItem, className, ...root }: ComboboxProps<T>): import("react/jsx-runtime").JSX.Element;
/** `<Combobox …/>` is the preset; the `Combobox.*` statics are the parts it is built from. */
export declare const Combobox: typeof ComboboxPreset & {
  Root: typeof ComboboxRoot;
  Field: typeof ComboboxField;
  LeadingIcon: typeof ComboboxLeadingIcon;
  Input: typeof ComboboxInput;
  Spinner: typeof ComboboxSpinner;
  Clear: typeof ComboboxClear;
  Toggle: typeof ComboboxToggle;
  Popup: typeof ComboboxPopup;
  Status: typeof ComboboxStatus;
  Options: typeof ComboboxOptions;
  Create: typeof ComboboxCreate;
  Action: typeof ComboboxAction;
};
//#endregion
export { ComboboxAction, ComboboxClear, ComboboxCreate, ComboboxField, ComboboxInput, ComboboxLeadingIcon, ComboboxOptions, ComboboxPopup, ComboboxRoot, ComboboxSpinner, ComboboxStatus, ComboboxToggle };