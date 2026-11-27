import { CheckboxGroup as CheckboxGroup$1 } from "@kitora/primitives/react";
//#region src/checkbox-group.d.ts
/**
 * A group of `Checkbox`es that share one value (the `value` of every ticked box). With `allValues` a `Checkbox`
 * with `parent` is the group's parent: checked when every child is, mixed when some are, and a press ticks or
 * clears them all.
 */
export interface CheckboxGroupProps extends CheckboxGroup$1.Props {
  /**
   * How the boxes are laid out, written as `data-orientation`: `vertical` (today's column) or `horizontal` (a
   * wrapping row). Layout only: a checkbox group is a `group`, which takes no `aria-orientation`, and each box is
   * its own Tab stop. Without it the group keeps today's column and writes no attribute.
   */
  orientation?: "vertical" | "horizontal";
}
/** A group of checkboxes sharing one array value, laid out as a column or a wrapping row; `CheckboxGroup` from @kitora/primitives. */
declare function CheckboxGroup({ className, orientation, ...props }: CheckboxGroupProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { CheckboxGroup };