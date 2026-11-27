import { PartProps } from "./componentProps.js";
import { NativeButtonProps } from "./buttonProps.js";
import * as React from "react";
//#region src/react/button.d.ts
/** The state a button exposes to `className`, `style` and `render`. */
export interface ButtonState {
  /** Whether the button is disabled. */
  disabled: boolean;
}
export interface ButtonProps extends NativeButtonProps, Omit<PartProps<"button", ButtonState>, "disabled"> {
  /** Whether the button ignores user interaction. @default false */
  disabled?: boolean | undefined;
  /** Keep a disabled button in the tab order (`aria-disabled` instead of `disabled`). @default false */
  focusableWhenDisabled?: boolean | undefined;
}
/** A button. Renders a `<button>`. */
export declare function Button(componentProps: ButtonProps): React.ReactElement;
export declare namespace Button {
  var displayName: string;
}
export declare namespace Button {
  type State = ButtonState;
  type Props = ButtonProps;
}
//#endregion