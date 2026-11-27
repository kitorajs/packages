import { Button } from "./button.js";
import { InputProps, InputSize } from "./input.js";
import { TextareaProps } from "./textarea.js";
import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/input-group.d.ts
export type InputGroupProps = React.ComponentProps<"div"> & {
  /** Opt-in height (`data-size`), the same scale as `Input`'s `size`. Unset keeps today's markup. A group with a textarea or a block addon still grows. */
  size?: InputSize;
};
/** A text field drawn as one box with addons (icons, text, buttons) inside it around the control, with opt-in heights. */
declare function InputGroup({ className, size, ...props }: InputGroupProps): import("react/jsx-runtime").JSX.Element;
declare const inputGroupAddonVariants: (props?: ({
  align?: "inline-start" | "inline-end" | "block-start" | "block-end" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/** An icon, text or button inside the input group, beside or above or below the control; a press on it focuses the control. */
declare function InputGroupAddon({ className, align, ...props }: React.ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>): import("react/jsx-runtime").JSX.Element;
declare const inputGroupButtonVariants: (props?: ({
  size?: "xs" | "sm" | "icon-xs" | "icon-sm" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/** A small ghost `Button` sized to sit inside the input group (a clear or copy button). */
declare function InputGroupButton({ className, type, variant, size, ...props }: Omit<React.ComponentProps<typeof Button>, "size" | "type"> & VariantProps<typeof inputGroupButtonVariants> & {
  /** The native button type; `button`, so a press inside a form does not submit it. @default "button" */
  type?: "button" | "submit" | "reset";
}): import("react/jsx-runtime").JSX.Element;
/** Muted text inside an input group addon (a unit, a prefix such as `https://`). */
declare function InputGroupText({ className, ...props }: React.ComponentProps<"span">): import("react/jsx-runtime").JSX.Element;
/** The input group's text field: an `Input` with its own border and ring removed, so the group draws them. */
declare function InputGroupInput({ className, ...props }: InputProps): import("react/jsx-runtime").JSX.Element;
/** The input group's multi-line field: a `Textarea` with its own border and ring removed, so the group draws them. */
declare function InputGroupTextarea({ className, ...props }: TextareaProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea };