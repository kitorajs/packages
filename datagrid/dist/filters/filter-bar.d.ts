//#region src/filters/filter-bar.d.ts
interface Props {
  /** Imperative open of the filter picker (column-header / `f` shortcut). */
  pickerOpen?: boolean;
  /** Called when the filter picker opens or closes, with the new state. */
  onPickerOpenChange?: (open: boolean) => void;
  /** Id of a field to open the picker on, skipping the field list (the column header's Filter… item). */
  pickerInitialField?: string | null;
  /** Called once the picker has used `pickerInitialField`, so the caller can clear it. */
  onPickerInitialFieldConsumed?: () => void;
  /** Ref to the search input, for focusing it from a shortcut. */
  searchInputRef?: React.Ref<HTMLInputElement>;
  /** Right-side toolbar slot (sort dropdown / view selector). */
  rightSlot?: React.ReactNode;
  /** Hide search input even when adapter declares `search`. */
  hideSearch?: boolean;
}
/**
 * Reads `filterFields` + `search` config from the data adapter, conditions /
 * search query from the UI provider, and renders search + filter picker +
 * pills + Clear.
 */
export declare function DataGridFilterBar({ pickerOpen: pickerOpenProp, onPickerOpenChange, pickerInitialField: pickerInitialFieldProp, onPickerInitialFieldConsumed, searchInputRef, rightSlot, hideSearch }: Props): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};