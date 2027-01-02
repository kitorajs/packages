import { UseRenderRenderProp } from "@kitora/primitives/react";
import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/button.d.ts
/**
 * Coarse-pointer hit area: an invisible `::after` grows the target to at least 44×44 under a touch
 * pointer (WCAG 2.5.5 / Apple HIG) without changing the drawn size. `min(0px, (100% - 44px) / 2)` is a
 * negative inset for a box under 44px and 0 for a larger one, so big buttons are untouched; nothing at
 * all applies under a fine pointer. Every button carries it (in `buttonVariants`); exported for a caller's
 * own small control. A pointer-only class, so the default look is unchanged.
 */
declare const BUTTON_HIT_AREA_CLASS = "pointer-coarse:after:absolute pointer-coarse:after:inset-x-[min(0px,calc((100%-44px)/2))] pointer-coarse:after:inset-y-[min(0px,calc((100%-44px)/2))]";
/** The button's class names for a variant and size, for an element that should look like a button. */
declare const buttonVariants: (props?: ({
  variant?: "destructive" | "link" | "default" | "secondary" | "outline" | "ghost" | "soft" | "destructive-soft" | null | undefined;
  size?: "sm" | "xs" | "icon-xs" | "icon-sm" | "default" | "lg" | "xl" | "icon" | "icon-lg" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
interface ButtonProps extends React.ComponentProps<'button'>, VariantProps<typeof buttonVariants> {
  /**
   * Render the single child element instead of a `<button>`, merging the
   * button's props onto it (classes joined, handlers chained, the child's
   * other props win). Built on `useRender` from @kitora/primitives, so no Radix Slot.
   * @default false
   */
  asChild?: boolean;
  /**
   * The primitives' render prop, an alias of `asChild` with the element given here instead of as the
   * child: an element (cloned with the button's props) or a function `(props) => element`. `asChild`
   * wins when both are given.
   */
  render?: UseRenderRenderProp | undefined;
  /**
   * Keep a disabled button in the tab order: `aria-disabled="true"` instead of `disabled`, clicks and
   * every key but Tab blocked (the primitive `useButton`), hover kept so a Tooltip can explain why.
   * @default false
   */
  focusableWhenDisabled?: boolean | undefined;
  /**
   * Whether the rendered element is a native `<button>`. Defaults to true unless `render`/`asChild` gives an
   * element other than `<button>`. A non-native element (a `<span>`, a `<div>`) always gets the button's
   * behaviour: `role="button"`, a tab stop, Enter and Space activate it, and `disabled` becomes `aria-disabled`
   * with clicks and keys blocked and no tab stop. A link (`<a>`) stays a link, and a component (a router's
   * `<Link>`) keeps the role, keys and tab stop of what it draws, with `nativeButton={false}` too; only
   * `disabled` then blocks it in the same way.
   */
  nativeButton?: boolean | undefined;
  /**
   * Busy: `aria-busy="true"` and `data-loading`, activation blocked but focus kept (focusable-disabled
   * semantics, so focus is not dropped mid-submit), full opacity. The children stay in place, invisible,
   * so the width does not jump, with a spinner centred over them. Controlled by this prop only.
   * @default false
   */
  loading?: boolean | undefined;
  /** While `loading`, show the spinner beside this text instead of over the hidden children. */
  loadingText?: React.ReactNode;
}
/** A button with Kitora's variants and sizes, plus `asChild` / `render`, `loading` and `focusableWhenDisabled`; built on the primitives' `useButton`. */
declare function Button({ className, variant, size, asChild, render, focusableWhenDisabled, nativeButton, loading, loadingText, children, ref, ...props }: ButtonProps): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
//#endregion
export { BUTTON_HIT_AREA_CLASS, Button, type ButtonProps, buttonVariants };