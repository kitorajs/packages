import { FilterOption } from "../../types.js";
import { ControlProps } from "./types.js";
//#region src/filters/controls/select-control.d.ts
type SelectControlProps = ControlProps<string | undefined> & {
  /** The choices to pick from. */
  options: FilterOption[];
  /** Whether a search box filters the list; when omitted it shows above three options. */
  searchable?: boolean;
};
/** A single-choice list for a filter value, with ↑/↓ and Enter; a pick commits at once. */
export declare function SelectControl({ value, onChange, onCommit, options, searchable }: SelectControlProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};