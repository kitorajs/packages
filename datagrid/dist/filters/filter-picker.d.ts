import { FilterCondition, FilterFieldDef } from "../types.js";
//#region src/filters/filter-picker.d.ts
interface Props<TWhere> {
  /** The fields a filter can be added on. */
  fields: readonly FilterFieldDef<TWhere>[];
  /** Called with the new condition when the user adds a filter. */
  onAdd: (cond: FilterCondition) => void;
  /** Whether the picker is open; leave undefined to let it keep its own state. */
  open?: boolean;
  /** Called when the picker opens or closes, with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** Id of a field to open on, skipping straight to its value step. */
  initialField?: string | null;
  /** Called once the picker has used `initialField`, so the caller can clear it. */
  onInitialFieldConsumed?: () => void;
}
/**
 * Single popover with two stages:
 * 1. Field picker (fuzzy-searchable, grouped)
 * 2. Inline value editor for the picked field
 */
export declare function FilterPicker<TWhere>({ fields, onAdd, open: openProp, onOpenChange, initialField, onInitialFieldConsumed }: Props<TWhere>): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};