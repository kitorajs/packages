import { DisplayItem, Entry, PopupPickerProps } from "./parts.js";
//#region src/ui/cascader.d.ts
export interface CascaderProps<T extends DisplayItem<T>> extends Omit<PopupPickerProps, "positioner"> {
  /** The root items; each may hold `children`. */
  readonly items: readonly NoInfer<T>[];
  /** The picked path, root first. */
  readonly value?: readonly string[];
  /** The path picked at the start when uncontrolled. @default [] */
  readonly defaultValue?: readonly string[];
  /** Called when a path is picked, with its ids and items, root first. */
  readonly onChange?: (path: string[], items: T[]) => void;
  /** Whether branches can be picked too, not only leaves. @default false */
  readonly changeOnSelect?: boolean;
  /** Whether hovering a branch opens its column (off: click or → only). @default false */
  readonly expandOnHover?: boolean;
  /** Fetches the children of a branch marked `hasChildren` when it first opens. */
  readonly loadChildren?: (item: T) => Promise<readonly T[]>;
  /** Text shown while nothing is picked; default a localised "Select…". */
  readonly placeholder?: string;
  /** Accessible name of the field when there is no visible label. */
  readonly "aria-label"?: string;
  /** Help or error text ids for the field (a form field's description and message). */
  readonly "aria-describedby"?: string;
  /** The field's id (for a `<label htmlFor>`). */
  readonly id?: string;
  /** Whether the field is disabled. @default false */
  readonly disabled?: boolean;
  /** Whether to draw the field as invalid (`aria-invalid`). @default false */
  readonly invalid?: boolean;
  /** Posts the value with a surrounding `<form>`: one entry per id of the picked path, in order (`FormData.getAll(name)` is the path); inside a `Field` the Field's `name` wins. */
  readonly name?: string;
  /** The `form` the value posts into (a control outside the `<form>` element). */
  readonly form?: string;
  /** Whether a surrounding `<form>` refuses to submit while no path is picked; focus moves to the control. */
  readonly required?: boolean;
  /** Path separator in the closed field. @default " / " */
  readonly separator?: string;
  /** Class names for the closed field, after `classNames.field`. */
  readonly className?: string;
  /** Column height in px (8 rows). @default 224 */
  readonly columnHeight?: number;
}
/** See the file header. */
export declare function Cascader<T extends DisplayItem<T> = Entry>({ items, value, defaultValue, onChange, changeOnSelect, expandOnHover, loadChildren, placeholder: placeholderProp, id, disabled: disabledProp, invalid: invalidProp, name, form, required, separator, className, open: openProp, defaultOpen, onOpenChange, classNames, columnHeight, ...aria }: CascaderProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion