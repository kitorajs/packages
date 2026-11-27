import { PartProps } from "./componentProps.js";
import { FieldRootState } from "./field/context.js";
import * as React from "react";
//#region src/react/radio.d.ts
export type RadioRootState = FieldRootState & {
  /** Whether the radio is checked. */
  checked: boolean;
  disabled: boolean;
  readOnly: boolean;
  required: boolean;
};
export interface RadioRootProps<Value = any> extends Omit<PartProps<"span", RadioRootState>, "value" | "onChange" | "id"> {
  /** The value this radio stands for; the group's value equals it while this radio is checked. */
  value: Value;
  /** Whether this radio ignores user interaction (the group's `disabled` also applies). @default false */
  disabled?: boolean | undefined;
  /** Whether the user cannot check this radio; it stays focusable (the group's `readOnly` also applies). @default false */
  readOnly?: boolean | undefined;
  /** Whether a choice is needed before the form submits (the group's `required` also applies). @default false */
  required?: boolean | undefined;
  /** The id of the hidden input, which is what a `<label for>` targets. */
  id?: string | undefined;
  /** A ref to the hidden input. */
  inputRef?: React.Ref<HTMLInputElement> | undefined;
  /** Whether the rendered element is a native `<button>` (set it true when `render` gives one). @default false */
  nativeButton?: boolean | undefined;
}
export type RadioIndicatorState = RadioRootState;
export interface RadioIndicatorProps extends PartProps<"span", RadioIndicatorState> {
  /** Keep the indicator in the DOM while the radio is unchecked. @default false */
  keepMounted?: boolean | undefined;
}
/** Represents the radio button itself. Renders a `<span>` and a hidden `<input>` beside it. */
export declare function RadioRoot<Value = any>(props: RadioRootProps<Value>): React.ReactElement;
export declare namespace RadioRoot {
  type State = RadioRootState;
  type Props<Value = any> = RadioRootProps<Value>;
}
/** Indicates whether the radio button is selected. Renders a `<span>` while checked. */
export declare function RadioIndicator(props: RadioIndicatorProps): React.ReactElement | null;
export declare namespace RadioIndicator {
  type State = RadioIndicatorState;
  type Props = RadioIndicatorProps;
}
//#endregion