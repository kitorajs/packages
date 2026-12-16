import { useRender } from "@kitora/primitives/react";
import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/typography.d.ts
/** The heading sizes, largest first; each `level` has a default size (1 → `3xl` … 6 → `sm`). */
type HeadingSize = "4xl" | "3xl" | "2xl" | "xl" | "lg" | "md" | "sm";
/** Heading levels: the `<h1>`…`<h6>` element the part renders. */
type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
/** The heading classes by `size`, for a host that styles its own element as a heading. */
declare const headingVariants: (props?: ({
  size?: "sm" | "lg" | "4xl" | "3xl" | "2xl" | "xl" | "md" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/**
 * A section heading. `level` (default 2) renders `<h1>`…`<h6>`; `size` sets the look independently of it (default
 * follows the level). `render` replaces the element and keeps the classes.
 */
declare function Heading({ level, size, className, render, ...props }: useRender.ComponentProps<"h2"> & {
  /** The heading level: which `<h1>`…`<h6>` element renders. @default 2 */
  level?: HeadingLevel;
  /** The visual size, independent of `level`. @default the level's size (1 → `3xl`, 2 → `2xl`, 3 → `xl`, 4 → `lg`, 5 → `md`, 6 → `sm`) */
  size?: HeadingSize;
}): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** The body-text classes by `size`, `tone` and `weight`, for a host that styles its own element as text. */
declare const textVariants: (props?: ({
  size?: "xs" | "sm" | "lg" | "md" | null | undefined;
  tone?: "destructive" | "foreground" | "muted" | null | undefined;
  weight?: "normal" | "medium" | "semibold" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/**
 * Body text: a `<p>` by default. `size` (`xs` 12px, `sm` 13px default, `md` 14px, `lg` 16px), `tone` (`foreground`,
 * `muted`, `destructive`; none inherits the colour around it), `weight`, `truncate` (one line with an ellipsis) and
 * `lineClamp` (N lines, then an ellipsis). `render` swaps the element (`render={<span />}` for inline text). A `truncate`
 * text is a `TruncatedText`: while it is cut, Kitora's tooltip shows the whole text on hover and keyboard focus.
 */
declare function Text({ size, tone, weight, truncate, lineClamp, className, style, render, ...props }: useRender.ComponentProps<"p"> & VariantProps<typeof textVariants> & {
  /** Keep to one line and end with an ellipsis; while it is cut, the tooltip shows the whole text. @default false */
  truncate?: boolean;
  /** Keep to this many lines and end with an ellipsis (wins over `truncate`). */
  lineClamp?: number;
}): import("react/jsx-runtime").JSX.Element;
/** A quotation: a `<blockquote>` with a start-edge rule (mirrors in right-to-left text). Put the source in `cite` and a `<footer>` inside. */
declare function Blockquote({ className, render, ...props }: useRender.ComponentProps<"blockquote">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** The list markers: CSS `list-style-type` values plus `none`. */
type ListMarker = "disc" | "circle" | "square" | "decimal" | "lower-alpha" | "upper-alpha" | "lower-roman" | "upper-roman" | "none";
/**
 * A list: `<ul>`, or `<ol>` with `ordered`. `marker` sets the bullet or numbering (default `disc`, `decimal` when
 * ordered; `none` drops it and the indent). `spacing` sets the gap between items. The markers sit in the start
 * padding, so they move to the right in right-to-left text.
 */
declare function List({ ordered, marker, spacing, className, render, ...props }: useRender.ComponentProps<"ul"> & {
  /** Render an `<ol>` (numbered) instead of a `<ul>`. @default false */
  ordered?: boolean;
  /** The marker style. @default "disc", or "decimal" when `ordered` */
  marker?: ListMarker;
  /** The gap between items. @default "sm" */
  spacing?: "none" | "sm" | "md";
}): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** One item of a `List`: an `<li>`. */
declare function ListItem({ className, render, ...props }: useRender.ComponentProps<"li">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
//#endregion
export { Blockquote, Heading, type HeadingLevel, type HeadingSize, List, ListItem, type ListMarker, Text, headingVariants, textVariants };