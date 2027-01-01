import { Separator as Separator$1 } from "./separator.js";
import { useRender } from "@kitora/primitives/react";
import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/item.d.ts
/** The item row's class names for a variant and size. */
declare const itemVariants: (props?: ({
  variant?: "default" | "outline" | "muted" | null | undefined;
  size?: "default" | "xs" | "sm" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/** The item media's class names for a variant. */
declare const itemMediaVariants: (props?: ({
  variant?: "image" | "default" | "icon" | "avatar" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
type ItemProps = useRender.ComponentProps<"div"> & VariantProps<typeof itemVariants> & {
  /** Mark the row as the selected one (`data-selected`, the list slot's fill). A selectable list sets it for you. */
  selected?: boolean;
  /** Dim the row and ignore the pointer (`data-disabled`, `aria-disabled`). A rendered `<button>` still needs its own `disabled`. */
  disabled?: boolean;
  /** Style as a control (hover fill, focus ring) when the row handles clicks itself; set for you when `render` is an `<a>` or `<button>` element (pass it with a function `render`). */
  interactive?: boolean;
};
/**
 * A row: `ItemMedia`, `ItemContent` (`ItemTitle`, `ItemDescription`) and `ItemActions`, with an optional `ItemHeader` and
 * `ItemFooter` spanning the row. `variant` is `default`, `outline` (an edge) or `muted` (a fill); `size` is `default`,
 * `sm` or `xs`. Presentational only: put inputs in a `Field`, not in the Item.
 */
declare function Item({ className, variant, size, selected, disabled, interactive, render, onClick, ...props }: ItemProps): import("react/jsx-runtime").JSX.Element;
/** A list of Items (`role="list"`, a column): each Item inside is a `role="listitem"`. Name it with `aria-label` when it stands alone. */
declare function ItemGroup({ className, render, ...props }: useRender.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/**
 * A rule between Items of a group: a ui `Separator` with no role of its own (`role="none"`). Inside the group's
 * `role="list"` only list items are allowed as children, and the rule is decoration: the list items already mark where
 * one row ends. A rule outside a group keeps the separator role.
 */
declare function ItemSeparator({ className, ...props }: React.ComponentProps<typeof Separator$1>): import("react/jsx-runtime").JSX.Element;
/**
 * The leading visual of a row, on the start side. `variant`: `default` (as given), `icon` (a bordered square holding an
 * icon), `image` (a clipped thumbnail) or `avatar` (a ui `Avatar` at 40px).
 */
declare function ItemMedia({ className, variant, render, ...props }: useRender.ComponentProps<"div"> & VariantProps<typeof itemMediaVariants>): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** The text column: `ItemTitle` over `ItemDescription`. It takes the free width and may shrink, so long text clamps instead of pushing the actions out. */
declare function ItemContent({ className, render, ...props }: useRender.ComponentProps<"div">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** The row's name. A `<div>` by default; `render={<h3 />}` makes it a heading. */
declare function ItemTitle({ className, render, ...props }: useRender.ComponentProps<"div">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** Secondary text, clamped to two lines. On a selected row it reads the list slot's secondary colour. */
declare function ItemDescription({ className, render, ...props }: useRender.ComponentProps<"p">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** Buttons, a switch, a badge or a menu trigger, on the end side. Below 22rem of the row's width it wraps under the content. */
declare function ItemActions({ className, render, ...props }: useRender.ComponentProps<"div">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** A full-width band above the row's media and content (a meta line, a tag row). */
declare function ItemHeader({ className, render, ...props }: useRender.ComponentProps<"div">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** A full-width band under the row's media and content (a timestamp, a progress bar). */
declare function ItemFooter({ className, render, ...props }: useRender.ComponentProps<"div">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
//#endregion
export { Item, ItemActions, ItemContent, ItemDescription, ItemFooter, ItemGroup, ItemHeader, ItemMedia, type ItemProps, ItemSeparator, ItemTitle, itemMediaVariants, itemVariants };