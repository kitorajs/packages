import { Field as Field$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/field.d.ts
/**
 * A form field: a label, a control (an `Input`, `Checkbox`, `Switch`, `RadioGroup` or `Slider` placed inside),
 * a description and an error, wired together. The label names the control and a press on it focuses or toggles
 * it, the description and the error are announced with it (`aria-describedby`), and the control reports
 * focus, change and validity back to the field, which writes `data-valid`, `data-invalid`, `data-touched`,
 * `data-dirty`, `data-filled`, `data-focused` and `data-disabled`. The styled controls already show `aria-invalid`.
 *
 * Validation: `validate` returns a message (or an array of them) or `null`; `validationMode` picks `onSubmit`
 * (default, then on every change after a submit), `onBlur` or `onChange`; the browser's own constraints
 * (`required`, `type="email"`, `pattern`, `minLength`) validate first. Inside a `Form` the field blocks a failed submit.
 */
export type FieldOrientation = "vertical" | "horizontal" | "responsive";
export interface FieldProps extends Field$1.Root.Props {
  /** Label beside or above the control, written as `data-orientation`. @default "vertical" */
  orientation?: FieldOrientation;
}
/** One form field: a label, its control, a description and an error, wired together for assistive tech and laid out vertically, horizontally or by container width; `Field.Root` from @kitora/primitives. */
declare function Field({ className, orientation, ...props }: FieldProps): import("react/jsx-runtime").JSX.Element;
/**
 * A stack of fields (or of `FieldSet`s, or of nested groups), and the size container a `responsive` Field reads.
 * Nested groups sit closer than top-level ones. Layout only: no role (wrap related fields in a `Fieldset` for a
 * named group).
 */
declare function FieldGroup({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The label and the description stacked as one column, for a horizontal field (and a choice card) where they sit beside the control. */
declare function FieldContent({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/**
 * A heading for a field that is not its control's label: the title of a choice card whose control is named by a
 * `FieldLabel` wrapping the whole card, or a section title. A plain `<div>`, so it names nothing by itself.
 */
declare function FieldTitle({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/**
 * A rule between fields or groups, with optional centred text ("Or continue with"). The rule is decorative
 * (the `Separator` underneath is a `separator`; with text the text carries the meaning and is read in order).
 */
declare function FieldSeparator({ className, children, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
export interface FieldLabelProps extends Field$1.Label.Props {
  /**
   * Draw a required marker: an asterisk after the text, `aria-hidden` (screen readers hear the control's own
   * `required` / `aria-required`, so the label is not read as "Email star"), and `data-required` on the label for
   * styling. Visual only: put `required` on the control too, which is what validates and announces it.
   * @default false
   */
  required?: boolean;
}
/** The accessible label of the control. A native `<label>`; a `Checkbox` or `Switch` placed inside it is labelled by it too. Its text can be selected and copied. */
declare function FieldLabel({ className, required, children, ...props }: FieldLabelProps): import("react/jsx-runtime").JSX.Element;
/** The form control. Prefer the styled `Input` from `@kitora/ui/input`, which is the same part with the field's look; this one reads the same `input` slot variables (design languages). */
declare function FieldControl({ className, ...props }: Field$1.Control.Props): import("react/jsx-runtime").JSX.Element;
/** More about the field; announced with the control. */
declare function FieldDescription({ className, ...props }: Field$1.Description.Props): import("react/jsx-runtime").JSX.Element;
/** The message shown while the field is invalid; `match` narrows it to one validity flag (`valueMissing`, `typeMismatch`...). */
declare function FieldError({ className, ...props }: Field$1.Error.Props): import("react/jsx-runtime").JSX.Element;
/** One item of a checkbox group or radio group, with its own label and description. */
declare function FieldItem({ className, ...props }: Field$1.Item.Props): import("react/jsx-runtime").JSX.Element;
/** A render function over the field's validity, for messages of your own. */
declare const FieldValidity: typeof Field$1.Validity;
//#endregion
export { Field, FieldContent, FieldControl, FieldDescription, FieldError, FieldGroup, FieldItem, FieldLabel, FieldSeparator, FieldTitle, FieldValidity };