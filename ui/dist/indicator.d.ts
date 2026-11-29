import { useRender } from "@kitora/primitives/react";
import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/indicator.d.ts
/** Where the badge sits: a corner of the child, in logical terms. */
type IndicatorPosition = "top-end" | "top-start" | "bottom-end" | "bottom-start";
/** The indicator badge's class names for a tone, size and dot / count shape. */
declare const indicatorBadgeVariants: (props?: ({
  tone?: "destructive" | "muted" | "success" | "primary" | null | undefined;
  size?: "sm" | "md" | null | undefined;
  dot?: boolean | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/** The text a count shows: the count, or `max+` above `max` (`99+`). */
declare function indicatorCountText(count: number, max: number): string;
/**
 * Wraps `children` and pins a badge to a corner. `count` draws a number (`max`, default 99, then `99+`); no count draws
 * a dot. `position` is a logical corner (default `top-end`), `offset` moves the badge inward in px, `processing` adds
 * a pulse (off under reduced motion), `label` names it for screen readers, `show={false}` hides it, `showZero` keeps a
 * count of 0. `render` replaces the wrapper element.
 */
declare function Indicator({ count, max, showZero, show, position, offset, processing, label, tone, size, badgeClassName, className, render, children, ...props }: useRender.ComponentProps<"span"> & Pick<VariantProps<typeof indicatorBadgeVariants>, "tone" | "size"> & {
  /** A number to show; leave it out for a dot. */
  count?: number;
  /** The largest count shown as is; above it the badge reads `max+`. @default 99 */
  max?: number;
  /** Keep the badge when `count` is 0. @default false */
  showZero?: boolean;
  /** Whether the badge is shown. @default true */
  show?: boolean;
  /** The corner, in logical terms (`end` is the right in left-to-right text). @default "top-end" */
  position?: IndicatorPosition;
  /** How far in px to move the badge inward from the corner (a round child's corner is empty). */
  offset?: number;
  /** A pulsing ring around the badge for "live" or "in progress"; reduced motion removes it. @default false */
  processing?: boolean;
  /** What the badge means, for screen readers ("3 unread messages"); the drawing is then hidden from them. */
  label?: string;
  /** Extra classes for the badge itself. */
  badgeClassName?: string;
}): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
//#endregion
export { Indicator, type IndicatorPosition, indicatorBadgeVariants, indicatorCountText };