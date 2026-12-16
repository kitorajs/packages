import { useRender } from "@kitora/primitives/react";
import * as React from "react";
//#region src/card.d.ts
/**
 * Opt-in surfaces; `default` adds nothing, so today's card is untouched. `elevated` lifts the card with a soft
 * shadow (the `--dk-card-elevated-shadow` slot value when a language sets one); `ghost` drops fill, edge and shadow
 * (a card that only groups its parts).
 */
declare const CARD_VARIANT_CLASS: {
  readonly default: "";
  readonly elevated: "shadow-[shadow:var(--dk-card-elevated-shadow,0_1px_2px_0_rgb(0_0_0/0.05),0_4px_12px_-2px_rgb(0_0_0/0.08))]";
  readonly ghost: "bg-transparent shadow-none ring-0";
};
type CardProps = useRender.ComponentProps<"div"> & {
  /** The padding and gaps: `sm` is tighter. @default "default" */
  size?: "default" | "sm";
  /** Surface. @default "default" */
  variant?: keyof typeof CARD_VARIANT_CLASS;
  /** Style as a control (hover edge, focus ring) when the card handles clicks itself; set for you when `render` is an `<a>` or `<button>` element (pass it with a function `render`). */
  interactive?: boolean;
};
/** A bordered surface for grouped content, with header, content and footer parts; renders a `div`, or a link or button through `render`. */
declare function Card({ className, size, variant, interactive, render, onClick, ...props }: CardProps): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** The card's top: title and description, with a `CardAction` in the end column when there is one. */
declare function CardHeader({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The card's title; a `<div>` by default, `render={<h3 />}` (or any level) gives it heading semantics. */
declare function CardTitle({ className, render, ...props }: useRender.ComponentProps<"div">): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
/** The card's muted supporting text, under the title. */
declare function CardDescription({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** A control in the card header's top end corner, beside the title and description. */
declare function CardAction({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The card's body, padded to line up with the header. */
declare function CardContent({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
/** The tinted band at the bottom of the card, above a rule. */
declare function CardFooter({ className, ...props }: React.ComponentProps<"div">): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Card, CardAction, CardContent, CardDescription, CardFooter, CardHeader, type CardProps, CardTitle };