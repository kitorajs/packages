import { FilterOperator } from "../../types.js";
//#region src/filters/controls/types.d.ts
export interface ControlProps<TValue = unknown> {
  /** The condition's operator. */
  operator: FilterOperator;
  /** The value being edited. */
  value: TValue;
  /** Called on every edit, with the new value. */
  onChange: (value: TValue) => void;
  /**
   * Called when the user signals "done" (Enter, button click).
   * Auto-commit controls (boolean, single-select) pass the new value here
   * because state from the just-fired onChange hasn't propagated yet.
   */
  onCommit?: (overrideValue?: TValue) => void;
  /** Whether the control takes focus when it mounts. */
  autoFocus?: boolean;
}
//#endregion