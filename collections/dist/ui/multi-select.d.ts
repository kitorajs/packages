import { CollectionNode } from "../core/model.js";
import { ItemMatcher } from "../core/filter.js";
import "../core/index.js";
import { ItemLoader } from "../react/async.js";
import "../react/index.js";
import { DisplayItem, Entry, ItemState, PopupPickerProps } from "./parts.js";
import { VirtualizedOption } from "./virtual-options.js";
import { ReactNode } from "react";
//#region src/ui/multi-select.d.ts
export interface MultiSelectProps<T extends DisplayItem<T>> extends Omit<PopupPickerProps, "positioner"> {
  /** The static options and sections, filtered by the query. */
  readonly items?: readonly NoInfer<CollectionNode<T>>[];
  /** Fetches the options for the query instead of filtering `items`. */
  readonly loadItems?: ItemLoader<T>;
  /** How a static option matches the query; default the label and keywords. */
  readonly match?: ItemMatcher<T>;
  /** Controlled selection (ids); leave undefined to let the control keep its own, seeded by `defaultValue`. */
  readonly value?: readonly string[];
  /** Ids selected at the start when uncontrolled. @default [] */
  readonly defaultValue?: readonly string[];
  /** Called when the selection changes, with the selected ids and their items. */
  readonly onChange?: (ids: string[], items: T[]) => void;
  /** Makes the item for a typed query; giving it shows the "Create …" row. */
  readonly onCreate?: (label: string) => T | Promise<T>;
  /** The "Create …" row's text for a query; default a localised "Create “query”". */
  readonly createLabel?: (query: string) => ReactNode;
  /** No more than this many values. */
  readonly max?: number;
  /** Text shown in the empty input while nothing is selected. */
  readonly placeholder?: string;
  /** Accessible name of the input when there is no visible label. */
  readonly "aria-label"?: string;
  /** Id of the element that names the input. */
  readonly "aria-labelledby"?: string;
  /** The input's id (for a `<label htmlFor>`). */
  readonly id?: string;
  /** Whether the control is disabled. @default false */
  readonly disabled?: boolean;
  /** Whether to draw the control as invalid (`aria-invalid`). @default false */
  readonly invalid?: boolean;
  /** Shown when no option matches; default a localised "No matches". */
  readonly emptyText?: ReactNode;
  /** Draws an option's content instead of its label, icon and description. */
  readonly renderItem?: (item: T, state: ItemState) => ReactNode;
  /** Chips shown before "+N" (default all). */
  readonly maxChips?: number;
  /** Class names for the field around the chips and the input, after `classNames.field`. */
  readonly className?: string;
  /** Max height of the popup list in px. @default 300 */
  readonly popupHeight?: number;
  /** Mount only the options in view (a long list): `true`, or `{ rowHeight }` (every row is `rowHeight` px, default 28). @default false */
  readonly virtualized?: VirtualizedOption;
}
/** See the file header. */
export declare function MultiSelect<T extends DisplayItem<T> = Entry>({ items, loadItems, match, value, defaultValue, onChange, onCreate, createLabel: createLabelProp, max, placeholder: placeholderProp, id, disabled, invalid, emptyText: emptyTextProp, renderItem, maxChips, className, open: openProp, defaultOpen, onOpenChange, classNames, popupHeight, virtualized, ...aria }: MultiSelectProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion