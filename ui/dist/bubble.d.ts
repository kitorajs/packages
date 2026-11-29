import { MessageAlign } from "./message.js";
import { useRender } from "@kitora/primitives/react";
import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/bubble.d.ts
/** The bubble looks. */
export declare const BUBBLE_VARIANTS: readonly ["default", "secondary", "muted", "tinted", "outline", "ghost", "destructive"];
/** One of `BUBBLE_VARIANTS`. */
export type BubbleVariant = (typeof BUBBLE_VARIANTS)[number];
/** The bubble's class names for a variant and side, for an element that should look like a bubble. */
declare const bubbleVariants: (props?: ({
  variant?: "default" | "secondary" | "destructive" | "outline" | "ghost" | "muted" | "tinted" | null | undefined;
  align?: "end" | "start" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
type BubbleProps = React.ComponentProps<"div"> & Omit<VariantProps<typeof bubbleVariants>, "align"> & {
  /** The side, instead of the enclosing `Message`'s (`start` when there is none). */
  align?: MessageAlign;
};
/** A message bubble: sizes to its content up to 85% of the row, its tail on the sender's side; `ghost` spans the row with no surface. */
declare function Bubble({ variant, align: alignProp, className, ...props }: BubbleProps): import("react/jsx-runtime").JSX.Element;
/** `BubbleContent`'s props: every `<div>` prop, and `render` to draw it as another element (a `<button>`, a link). */
type BubbleContentProps = useRender.ComponentProps<"div">;
/** The bubble's inner element; `render` makes it interactive (`render={<button />}`), with a focus ring in the bubble's corners. */
declare function BubbleContent({ className, render, ...props }: BubbleContentProps): React.ReactElement<unknown, string | React.JSXElementConstructor<any>>;
//#endregion
export { Bubble, BubbleContent, type BubbleContentProps, type BubbleProps, bubbleVariants };