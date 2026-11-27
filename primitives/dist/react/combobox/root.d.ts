import { ComboboxChangeEventDetails } from "./context.js";
import { AriaComboboxProps } from "./aria-combobox.js";
import * as React from "react";
//#region src/react/combobox/root.d.ts
type ValueOf<Value, Multiple extends boolean | undefined> = Multiple extends true ? Value[] : Value;
export interface ComboboxRootProps<Value, Multiple extends boolean | undefined = false> extends Omit<AriaComboboxProps<Value, "single">, "selectionMode" | "selectedValue" | "defaultSelectedValue" | "onSelectedValueChange" | "formAutoComplete" | "autoComplete" | "fillInputOnItemPress"> {
  /** Whether multiple items can be chosen (shown as chips). @default false */
  multiple?: Multiple | undefined;
  /** The chosen value (controlled); an array when `multiple`. */
  value?: ValueOf<Value, Multiple> | null | undefined;
  /** The chosen value at first (uncontrolled). */
  defaultValue?: ValueOf<Value, Multiple> | null | undefined;
  /** Called when the chosen value changes, with why; `details.cancel()` refuses the change. */
  onValueChange?: ((value: ValueOf<Value, Multiple> | (Multiple extends true ? never : null), eventDetails: ComboboxChangeEventDetails) => void) | undefined;
  /** A hint to the browser for autofill (the `autocomplete` attribute of the hidden input). */
  autoComplete?: string | undefined;
}
/** The root's state: empty, since the root renders no element of its own. */
export interface ComboboxRootState {}
/** Groups all parts of the combobox. Doesn't render its own HTML element (a hidden input beside its children submits the value). */
export declare function ComboboxRoot<Value, Multiple extends boolean | undefined = false>(props: ComboboxRootProps<Value, Multiple>): React.ReactElement;
export declare namespace ComboboxRoot {
  var displayName: string;
}
export declare namespace ComboboxRoot {
  type Props<Value, Multiple extends boolean | undefined = false> = ComboboxRootProps<Value, Multiple>;
  type State = ComboboxRootState;
}
//#endregion
export {};