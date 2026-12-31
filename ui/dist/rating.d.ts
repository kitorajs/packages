import { Rating as Rating$1 } from "@kitora/primitives/react";
import * as React from "react";
import { VariantProps } from "class-variance-authority";
//#region src/rating.d.ts
/** The classes of one rating item (focus ring, hover growth, icon size by `size`), for a host that draws its own items. */
declare const ratingItemVariants: (props?: ({
  size?: "sm" | "lg" | "md" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
type RatingProps = Rating$1.Root.Props & VariantProps<typeof ratingItemVariants> & {
  /** The icon each item draws (outlined when empty, filled when chosen). @default a star */
  icon?: React.ReactNode;
  /** Classes for each item. */
  itemClassName?: string;
};
/**
 * A star rating. Every `Rating.Root` prop passes through (`value` / `defaultValue` / `onValueChange`, `max` default 5,
 * `allowHalf`, `clearable`, `readOnly`, `disabled`, `name`, `getItemLabel`); `size` is `sm`, `md` (default) or `lg`;
 * `icon` swaps the star. Give it an accessible name (`aria-label` or `aria-labelledby`).
 */
declare function Rating({ size, icon, className, itemClassName, max, ...props }: RatingProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Rating, type RatingProps, ratingItemVariants };