import { Toggle as Toggle$1 } from "@kitora/primitives/react";
import { VariantProps } from "class-variance-authority";
//#region src/toggle.d.ts
/** The toggle's classes by `variant` and `size`, shared by `ToggleGroupItem` and `SegmentedControl`. */
declare const toggleVariants: (props?: ({
  variant?: "default" | "outline" | null | undefined;
  size?: "sm" | "lg" | "default" | null | undefined;
} & import("class-variance-authority/types").ClassProp) | undefined) => string;
/** A two-state button (pressed or not, `aria-pressed`): `Toggle` from @kitora/primitives with a muted pressed fill, in two looks and three sizes. */
declare function Toggle({ className, variant, size, ...props }: Toggle$1.Props & VariantProps<typeof toggleVariants>): import("react/jsx-runtime").JSX.Element;
//#endregion
export { Toggle, toggleVariants };