import * as React from "react";
//#region src/label.d.ts
export type LabelProps = React.ComponentProps<"label"> & {
  /**
   * Marks the field as required with an asterisk after the text (`data-required`). The asterisk is `aria-hidden`: the
   * control's own `required` / `aria-required` is what assistive technology announces, so set that on the control too.
   */
  required?: boolean;
};
/** A form label; the caller associates it, with `htmlFor` or by wrapping the control. Its text can be selected and copied like any other text on the page. */
declare function Label({ className, htmlFor, required, children, ...props }: LabelProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Label };