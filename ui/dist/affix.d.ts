import { Button } from "./button.js";
import { useRender } from "@kitora/primitives/react";
import * as React from "react";
//#region src/affix.d.ts
/** A viewport corner, in logical terms. */
type AffixPosition = "bottom-end" | "bottom-start" | "top-end" | "top-start";
/**
 * Pins its content to a viewport corner. `position` is a logical corner (default `bottom-end`), `offset` the distance
 * from the edges in px (default 20, plus the safe-area insets), `zIndex` its stacking (default 50). Portalled unless
 * `withinPortal={false}`. `render` replaces the element.
 */
declare function Affix({ position, offset, zIndex, withinPortal, className, style, render, ...props }: useRender.ComponentProps<"div"> & {
  /** The corner, in logical terms (`end` is the right in left-to-right text). @default "bottom-end" */
  position?: AffixPosition;
  /** The distance from the edges in px, before the safe-area insets. @default 20 */
  offset?: number;
  /** The stacking order. @default 50 */
  zIndex?: number;
  /** Render at the end of the body (or the portal container) instead of in place. @default true */
  withinPortal?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/**
 * The floating button's look on a `Button` (`size="icon"`): a shadow, the size and the shape. `xs` is Button's own 32px icon size
 * (BackToTop's, which follows a design language's button height); `sm` 40px, `default` 48px, `lg` 56px. `shape` `circle` is round,
 * `square` keeps the button slot's corner. `extended` (icon plus text) is as tall as the size and as wide as its text.
 */
declare const floatButtonVariants: (props?: ({
  size?: "xs" | "sm" | "lg" | "default" | null | undefined;
  shape?: "circle" | "square" | null | undefined;
  extended?: boolean | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/**
 * A "back to top" button in a viewport corner, shown once `target` (default the window) has scrolled past `threshold`
 * px. Pressing it scrolls to the top, smoothly unless the user prefers reduced motion. `label` is the button's
 * accessible name and tooltip (default "Back to top"); `children` replaces the arrow icon. `scrolled` with
 * `onScrolledChange` controls whether it shows (for a host that tracks scrolling itself).
 */
declare function BackToTop({ threshold, target, label, scrolled: scrolledProp, onScrolledChange, children, position, offset, zIndex, withinPortal, affixClassName, className, onClick, ...props }: Omit<React.ComponentProps<typeof Button>, "children"> & {
  /** Show after scrolling this many px. @default 300 */
  threshold?: number;
  /** The scroll container to watch and scroll; default the window. */
  target?: () => HTMLElement | null;
  /** The button's accessible name and native tooltip. @default "Back to top" */
  label?: string;
  /** Whether the button shows (controlled); default it follows the scroll position. */
  scrolled?: boolean;
  /** Called when the scroll position crosses `threshold`, with whether it is past it. */
  onScrolledChange?: (scrolled: boolean) => void;
  /** The button's content. @default an arrow-up icon */
  children?: React.ReactNode;
  /** Classes for the `Affix` around the button (`className` styles the button); `absolute` with `withinPortal={false}` pins it inside a positioned box. */
  affixClassName?: string;
} & Pick<React.ComponentProps<typeof Affix>, "position" | "offset" | "zIndex" | "withinPortal">): import("react/jsx-runtime").JSX.Element | null;
//#endregion
export { Affix, type AffixPosition, BackToTop, floatButtonVariants };