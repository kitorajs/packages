import { Separator, UseRenderRenderProp } from "@kitora/primitives/react";
import * as React from "react";
//#region src/button-group.d.ts
/** The axis a button group lays its buttons out on. */
type ButtonGroupOrientation = 'horizontal' | 'vertical';
interface ButtonGroupProps extends React.ComponentProps<'div'> {
  /**
   * The axis the buttons are joined along. `vertical` stacks them (full width each, outer corners top and
   * bottom). Written as `data-orientation`. The group keeps `role="group"`, which has no `aria-orientation`
   * in WAI-ARIA 1.2 (axe flags it), so the axis is not announced: a group of buttons is not a composite
   * widget with arrow keys, and each button is its own tab stop. @default "horizontal"
   */
  orientation?: ButtonGroupOrientation | undefined;
}
/**
 * Joined buttons. Shares borders, rounds only outer corners (with the `button` slot's corner, so a design language rounds them as its buttons).
 *
 * Children should be <Button> (or `ButtonGroupText` / `ButtonGroupSeparator`). The group layers `[&>*]`
 * selectors to collapse internal borders + neutralize per-button radii.
 */
declare function ButtonGroup({ className, orientation, ...props }: ButtonGroupProps): import("react/jsx-runtime").JSX.Element;
/**
 * A visible 1px seam between two joined buttons. Solid buttons have transparent borders, so two of them
 * butt into one block with no divider; this draws one.
 *
 * Layout: the group pulls every child after the first back 1px, so the separator sits exactly on the pixel
 * the two buttons share and the group's width (or height) is the same with or without it. `z-15` keeps the
 * line above a hovered neighbour (z-10) but under a focused one (z-20), whose ring must not be cut.
 *
 * Colour: after a solid button (`default`, `destructive`) the line is that button's foreground at 30%, a
 * light seam on the fill; after anything else (outline, secondary, ghost, text) it is the `border` token,
 * which on an outline group lies exactly on the shared border and changes nothing. The selector reads the
 * Button's own `data-variant`, so no prop is needed.
 *
 * `role="separator"` with `aria-orientation` (the primitive Separator): the line runs across the group's
 * axis, so a horizontal group's separator is `vertical`, read from the group unless `orientation` is given.
 */
declare function ButtonGroupSeparator({ className, orientation, ...props }: Separator.Props): import("react/jsx-runtime").JSX.Element;
interface ButtonGroupTextProps extends React.ComponentProps<'div'> {
  /** Render another element (a `<label>` for an input beside it, say) with these props and classes. */
  render?: UseRenderRenderProp | undefined;
}
/**
 * A non-interactive cell in the group: a unit, a prefix, a count. Drawn on an outline button's surface
 * (card fill, `border` edge, the `button` slot's outline shadow and medium-size text) so it joins the
 * buttons beside it; the group stretches it to their height. Not focusable and no role: it is text.
 */
declare function ButtonGroupText({ className, render, ref, ...props }: ButtonGroupTextProps): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/**
 * Segmented control — a muted track with the active segment lifted onto
 * a card surface. Active items use `data-active` for styling.
 */
declare function SegmentedGroup({ className, ...props }: React.ComponentProps<'div'>): import("react/jsx-runtime").JSX.Element;
//#endregion
export { ButtonGroup, type ButtonGroupOrientation, type ButtonGroupProps, ButtonGroupSeparator, ButtonGroupText, type ButtonGroupTextProps, SegmentedGroup };