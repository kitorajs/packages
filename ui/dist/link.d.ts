import { useRender } from "@kitora/primitives/react";
import { ComponentProps } from "react";
import { VariantProps } from "class-variance-authority";
//#region src/link.d.ts
/** The link's class names for an underline mode, for an element that should look like a link. */
declare const linkVariants: (props?: ({
  underline?: "none" | "hover" | "always" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/**
 * An inline link. `underline` is `hover` (default), `always` or `none`; `external` opens in a new tab with a safe
 * `rel`, an icon and announced text; `render` draws it as a router link or a button with the same look.
 */
declare function Link({ underline, external, externalLabel, className, render, children, ...props }: useRender.ComponentProps<"a"> & VariantProps<typeof linkVariants> & {
  /** Open in a new tab (`target="_blank"`, `rel="noopener noreferrer"`), with an icon and announced text. @default false */
  external?: boolean;
  /** The visually hidden text an external link adds for screen readers. @default "(opens in a new tab)" */
  externalLabel?: string;
}): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
/**
 * The positioned container of a clickable card (`position: relative`, `data-slot="link-box"`). Put exactly one
 * {@link LinkOverlay} inside it (the card's title); links, buttons and inputs next to it stay clickable. It takes the
 * card's own look through `className`, or is drawn as a ui `Card` with `render={<Card />}`. Do not wrap another
 * positioned element around the overlay: the overlay stretches to the nearest positioned ancestor.
 */
declare function LinkBox({ className, render, ...props }: useRender.ComponentProps<"div">): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
/**
 * The link that makes its whole {@link LinkBox} clickable: a {@link Link} (all its props: `href`, `external`,
 * `render` for a router link) with no underline by default, whose `::before` covers the box. Its own focus ring is
 * turned off because the box draws one. Give it the card's title as its text, so the card has one accessible name.
 */
declare function LinkOverlay({ underline, className, ...props }: ComponentProps<typeof Link>): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Link, LinkBox, LinkOverlay, linkVariants };