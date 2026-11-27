import { PartProps } from "./componentProps.js";
import { NoneChangeEventDetails, NoneChangeReason } from "./eventDetails.js";
import * as React from "react";
//#region src/react/toggle-group.d.ts
export type ToggleGroupState = {
  /** Whether the group (and so every toggle in it) is disabled. */
  disabled: boolean;
  /** Whether more than one toggle may be pressed at once. */
  multiple: boolean;
  /** The group's orientation. */
  orientation: "horizontal" | "vertical";
};
export interface ToggleGroupProps<Value extends string = string> extends Omit<PartProps<"div", ToggleGroupState>, "defaultValue" | "value" | "onChange"> {
  /** The values of the pressed toggles (controlled). */
  value?: readonly Value[] | undefined;
  /** The values of the toggles pressed at first (uncontrolled). @default [] */
  defaultValue?: readonly Value[] | undefined;
  /** Called when a toggle is pressed on or off, with the group's new value (`details.cancel()` vetoes). */
  onValueChange?: ((groupValue: Value[], eventDetails: NoneChangeEventDetails) => void) | undefined;
  /** Whether the group ignores user interaction. @default false */
  disabled?: boolean | undefined;
  /** Whether more than one toggle may be pressed at once. @default false */
  multiple?: boolean | undefined;
  /** Whether focus wraps from the last toggle to the first and back. @default true */
  loopFocus?: boolean | undefined;
  /** The direction of the arrow keys. @default "horizontal" */
  orientation?: "horizontal" | "vertical" | undefined;
  /**
   * Whether a press that would leave no toggle pressed is cancelled (the last pressed toggle stays pressed and
   * `onValueChange` is not called). Not part of Base UI, whose groups can always be emptied. @default false
   */
  disallowEmptySelection?: boolean | undefined;
}
/** Provides a shared state to a series of toggle buttons. Renders a `<div>`. */
export declare function ToggleGroup<Value extends string = string>(props: ToggleGroup.Props<Value>): React.ReactElement;
export declare namespace ToggleGroup {
  type State = ToggleGroupState;
  type Props<Value extends string = string> = ToggleGroupProps<Value>;
  type ChangeEventReason = NoneChangeReason;
  type ChangeEventDetails = NoneChangeEventDetails;
}
//#endregion