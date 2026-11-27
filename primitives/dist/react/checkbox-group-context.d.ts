import { ParentCheckboxState, ParentCycle } from "../core/checkbox-group.js";
import { FieldValidation } from "./field/context.js";
import { NoneChangeEventDetails } from "./eventDetails.js";
import * as React from "react";
//#region src/react/checkbox-group-context.d.ts
/** The parent checkbox's side of a group: its id, state and the handlers a checkbox with `parent` or inside the group gets. */
export interface CheckboxGroupParent {
  id: string;
  indeterminate: boolean;
  /** Props for the parent checkbox (`checked`, `indeterminate`, `aria-controls`, `onCheckedChange`). */
  getParentProps: () => CheckboxGroupParentProps;
  /** Props for the child checkbox with this value (`checked`, `onCheckedChange`). */
  getChildProps: (childValue: string) => CheckboxGroupChildProps;
  /** Which children are disabled, so the parent leaves them alone. */
  disabledStatesRef: React.RefObject<Map<string, boolean>>;
}
/** What the group hands its parent checkbox (the one that checks or clears every child). */
export interface CheckboxGroupParentProps extends ParentCheckboxState {
  /** The parent checkbox's id. */
  id: string;
  /** The ids of the child checkboxes it controls. */
  "aria-controls": string;
  /** Checks or clears every child (or restores the last mix). */
  onCheckedChange: (checked: boolean, details: NoneChangeEventDetails) => void;
}
/** What the group hands one child checkbox, by its value. */
export interface CheckboxGroupChildProps {
  /** Whether the group's value holds this child. */
  checked: boolean;
  /** Adds the child's value to the group's value or removes it. */
  onCheckedChange: (checked: boolean, details: NoneChangeEventDetails) => void;
}
/** Inside a `CheckboxGroup`: its value, the parent and child wiring and its disabled state, for a checkbox of your own. */
export interface CheckboxGroupContextValue {
  allValues: readonly string[] | undefined;
  value: readonly string[];
  defaultValue: readonly string[] | undefined;
  setValue: (value: string[], details: NoneChangeEventDetails) => void;
  parent: CheckboxGroupParent;
  disabled: boolean;
  validation: FieldValidation;
  /** Registers a checkbox's element as the group's control (the first non-parent one). */
  registerControlRef: (element: HTMLElement | null) => void;
}
/** The enclosing checkbox group, or `undefined` for a checkbox outside one. */
export declare function useCheckboxGroupContext(): CheckboxGroupContextValue | undefined;
//#endregion