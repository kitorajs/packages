import { useRender } from "@kitora/primitives/react";
import { VariantProps } from "class-variance-authority";
//#region src/badge.d.ts
/** The badge's class names for a variant and size, for an element that should look like a badge. */
declare const badgeVariants: (props?: ({
  variant?: "destructive" | "link" | "default" | "secondary" | "outline" | "ghost" | null | undefined;
  size?: "sm" | "md" | "lg" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/** A small pill label for a status, count or tag; renders a `span`, or another element through `render` (a link). */
declare function Badge({ className, variant, size, render, ...props }: useRender.ComponentProps<"span"> & VariantProps<typeof badgeVariants>): import("react").ReactElement<unknown, string | import("react").JSXElementConstructor<any>>;
//#endregion
export { Badge, badgeVariants };