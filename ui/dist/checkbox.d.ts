import { ChoiceLabelProps } from "./choice-label.js";
import { Checkbox as Checkbox$1 } from "@kitora/primitives/react";
//#region src/checkbox.d.ts
/**
 * Design-language slot `checkbox` (@kitora/theme core `CheckboxSlot`): the box's size, radius, empty
 * fill, checked sheen, shadow, tick size and focus ring read `var(--dk-checkbox-…, <Kitora value>)`,
 * so the default look is unchanged (see button.tsx).
 *
 * Label wiring, two ways:
 * - pass `id` and point your own `<label htmlFor={id}>` at it: Base UI puts the
 *   id on the checkbox's hidden `<input>`, so a click on that label toggles the
 *   box and the label becomes its accessible name;
 * - or pass `label` and the checkbox renders the `<label>` beside itself
 *   (generating an id when you gave none). Without `label` the markup is
 *   exactly the bare control, as before.
 *
 * `description` adds a line under the label, announced with the box (`aria-describedby`, after any
 * description the enclosing Field adds). The label / description contract is the same on `Switch` and
 * `RadioGroupItem` (see choice-label.ts).
 *
 * Inside a `Field` the Field's label names it; inside a `CheckboxGroup` its
 * `value` joins the group's, and with `parent` it is the group's parent box
 * (mixed, drawn with a dash, while only some children are ticked).
 */
export interface CheckboxProps extends Checkbox$1.Root.Props, ChoiceLabelProps {
  /**
   * Opt-in box size, written as `data-size`; no size keeps today's box. `sm` and `lg` read
   * `--dk-checkbox-size-sm` / `--dk-checkbox-size-lg` (box) and `--dk-checkbox-mark-sm` / `--dk-checkbox-mark-lg`
   * (tick) with 14px / 20px and 12px / 16px as the Kitora values.
   */
  size?: "sm" | "lg";
}
/** A checkbox with an optional label and description beside it and opt-in sizes; the box is `Checkbox.Root` from @kitora/primitives. */
declare function Checkbox({ className, label, description, wrapperClassName, labelClassName, descriptionClassName, size, id, ...props }: CheckboxProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Checkbox };