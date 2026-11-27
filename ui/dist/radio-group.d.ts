import { ChoiceLabelProps } from "./choice-label.js";
import { Radio, RadioGroup as RadioGroup$1 } from "@kitora/primitives/react";
//#region src/radio-group.d.ts
export interface RadioGroupProps extends RadioGroup$1.Props {
  /**
   * How the radios are laid out, written as `data-orientation` and `aria-orientation`: `vertical` (a column) or
   * `horizontal` (a wrapping row). Layout and announcement only: the arrow keys stay the primitives' (both axes,
   * as in Base UI; RTL flips left and right). Without it the group keeps today's grid and writes neither attribute.
   */
  orientation?: "vertical" | "horizontal";
}
/** A group of radios with one value: `RadioGroup` from @kitora/primitives laid out as a column, or a wrapping row with `orientation="horizontal"`. */
declare function RadioGroup({ className, orientation, ...props }: RadioGroupProps): import("react/jsx-runtime").JSX.Element;
export interface RadioGroupItemProps extends Radio.Root.Props, ChoiceLabelProps {}
/** One radio in a `RadioGroup`: the themed circle and dot, with an optional `label` and `description` beside it. */
declare function RadioGroupItem({ className, label, description, wrapperClassName, labelClassName, descriptionClassName, id, ...props }: RadioGroupItemProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { RadioGroup, RadioGroupItem };