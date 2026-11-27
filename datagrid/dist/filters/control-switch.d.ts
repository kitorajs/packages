import { FilterFieldDef, FilterOperator } from "../types.js";
//#region src/filters/control-switch.d.ts
interface Props<TWhere> {
  /** The filter field whose control to render. */
  field: FilterFieldDef<TWhere>;
  /** The chosen operator; `in` and `notIn` turn single-value controls into multi-value ones. */
  operator: FilterOperator;
  /** The current value being edited. */
  value: unknown;
  /** Called on every edit, with the new value. */
  onChange: (v: unknown) => void;
  /** Called when the user is done (Enter, a pick); auto-commit controls pass the new value. */
  onCommit: (overrideValue?: unknown) => void;
  /** Called by relation controls with the labels of the picked ids. */
  onLabelsChange?: (labels: Record<string, string>) => void;
}
/**
 * Renders the right control for the field's type. Used by FilterPicker
 * (new filter flow) and FilterValuePopover (pill edit).
 */
export declare function ControlSwitch<TWhere>({ field, operator, value, onChange, onCommit, onLabelsChange }: Props<TWhere>): import("react/jsx-runtime").JSX.Element;
/** Default value to seed when adding a new filter. select / relation default
 *  to single (undefined); paired with `in` / `notIn` they default to []. */
export declare function defaultValueForType(type: FilterFieldDef<unknown>['type'], operator?: FilterOperator): unknown;
/** True when this field type / operator pair needs an explicit Apply button. */
export declare function needsApplyButton(type: FilterFieldDef<unknown>['type'], operator?: FilterOperator): boolean;
//#endregion
export {};