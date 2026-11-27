import { ItemMatcher } from "../core/filter.js";
import "../core/index.js";
import { DisplayItem, Entry, PopupPickerProps } from "./parts.js";
import { ReactNode } from "react";
//#region src/ui/tree-select.d.ts
export interface TreeSelectProps<T extends DisplayItem<T>> extends PopupPickerProps {
  /** The root items; each may hold `children`. */
  readonly items: readonly NoInfer<T>[];
  /** Whether one item or many can be picked. @default "single" */
  readonly selectionMode?: "single" | "multiple";
  /** Selected ids (leaf ids in multiple mode). */
  readonly value?: readonly string[];
  /** Ids selected at the start when uncontrolled. @default [] */
  readonly defaultValue?: readonly string[];
  /** Called when the selection changes, with the selected ids. */
  readonly onChange?: (ids: string[]) => void;
  /** Whether branches can be picked too, in single mode (off: leaves only). @default false */
  readonly selectBranches?: boolean;
  /** Fetches the children of a branch marked `hasChildren` when it first opens. */
  readonly loadChildren?: (item: T) => Promise<readonly T[]>;
  /** How an item matches the popup's search; default the label and keywords. */
  readonly match?: ItemMatcher<T>;
  /** Text shown while nothing is selected; default a localised "Select…". */
  readonly placeholder?: string;
  /** Accessible name of the control when there is no visible label. */
  readonly "aria-label"?: string;
  /** The control's id (for a `<label htmlFor>`). */
  readonly id?: string;
  /** Whether the control is disabled. @default false */
  readonly disabled?: boolean;
  /** Whether to draw the control as invalid (`aria-invalid`). @default false */
  readonly invalid?: boolean;
  /** Posts the value with a surrounding `<form>`: one entry per id (`FormData.getAll(name)`); inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** The `form` the value posts into (a control outside the `<form>` element). */
  readonly form?: string;
  /** Whether a surrounding `<form>` refuses to submit while nothing is chosen; focus moves to the control. */
  readonly required?: boolean;
  /** Chips shown before "+N" in multiple mode. @default 3 */
  readonly maxChips?: number;
  /** Class names for the closed control, after `classNames.field`. */
  readonly className?: string;
  /** Max height of the popup's tree in px. @default 280 */
  readonly popupHeight?: number;
  /** Text for an empty tree; not drawn at the moment: the popup tree shows its own "No matches" or "Empty". */
  readonly emptyText?: ReactNode;
}
/** See the file header. */
export declare function TreeSelect<T extends DisplayItem<T> = Entry>({ items, selectionMode, value, defaultValue, onChange, selectBranches, loadChildren, match, placeholder: placeholderProp, id, disabled: disabledProp, invalid: invalidProp, name, form, required, maxChips, className, open: openProp, defaultOpen, onOpenChange, positioner, classNames, popupHeight, ...aria }: TreeSelectProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion