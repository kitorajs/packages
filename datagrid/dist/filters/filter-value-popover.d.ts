import { FilterFieldDef, FilterOperator } from "../types.js";
import * as React from "react";
//#region src/filters/filter-value-popover.d.ts
interface Props<TWhere> {
  /** The field whose condition is edited. */
  field: FilterFieldDef<TWhere>;
  /** The operator the editor starts with. */
  initialOperator: FilterOperator;
  /** The value the editor starts with. */
  initialValue: unknown;
  /**
   * When true, `open` + `onOpenChange` drive the popover; otherwise it keeps its own state.
   * @default false
   */
  controlled?: boolean;
  /** Whether the popover is open, when `controlled`. */
  open?: boolean;
  /**
   * Uncontrolled only: whether the popover starts open. Defaults to false, so
   * it opens on the user's click or key on the trigger; pass true for a flow
   * that wants the editor up the moment it mounts (e.g. right after a filter
   * is added). Ignored when `controlled`.
   * @default false
   */
  defaultOpen?: boolean;
  /** Called when the popover opens or closes, with the new state. */
  onOpenChange?: (open: boolean) => void;
  /** The element that opens the popover; must be a `<button>` (it becomes the popover trigger). */
  trigger?: React.ReactNode;
  /** Called with the operator, value and relation labels when the user applies the edit. */
  onApply: (cond: {
    operator: FilterOperator;
    value: unknown;
    labels?: Record<string, string>;
  }) => void;
  /** Called when the user closes the popover without applying. */
  onCancel?: () => void;
}
/**
 * Standalone operator + value editor popover. Used to edit an existing
 * filter pill (the pill is the trigger).
 */
export declare function FilterValuePopover<TWhere>({ field, initialOperator, initialValue, controlled, open: openProp, defaultOpen, onOpenChange, trigger, onApply, onCancel }: Props<TWhere>): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};