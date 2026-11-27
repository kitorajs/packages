import { FilterOption } from "../../types.js";
import { ControlProps } from "./types.js";
//#region src/filters/controls/multi-select-control.d.ts
type MultiSelectControlProps = ControlProps<string[]> & {
  /** The choices to pick from. */
  options: FilterOption[];
  /** Whether a search box filters the list; when omitted it shows above three options. */
  searchable?: boolean;
};
/**
 * Multi-select filter value: the collections `Listbox` in multiple mode, with
 * a search box above it when there are more than three options (or
 * `searchable`). Click or Space toggles an option, Enter (in the list or in
 * the search box) commits through `onCommit`, ArrowDown in the search box
 * moves into the list, and a footer counts the selection.
 */
export declare function MultiSelectControl({ value, onChange, onCommit, options, searchable }: MultiSelectControlProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};