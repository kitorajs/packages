import { FilterCondition, FilterFieldDef } from "../types.js";
//#region src/filters/filter-pill.d.ts
interface Props<TWhere> {
  /** The field the condition filters on. */
  field: FilterFieldDef<TWhere>;
  /** The active condition the pill shows and edits. */
  condition: FilterCondition;
  /** Called with the edited condition when the user applies a change. */
  onUpdate: (cond: FilterCondition) => void;
  /** Called when the pill's remove button is clicked. */
  onRemove: () => void;
}
/** One active filter in the filter bar: field, operator and value, with a popover to edit it and a button to remove it. */
export declare function FilterPill<TWhere>({ field, condition, onUpdate, onRemove }: Props<TWhere>): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};