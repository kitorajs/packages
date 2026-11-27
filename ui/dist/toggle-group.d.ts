import { toggleVariants } from "./toggle.js";
import { Toggle, ToggleGroup as ToggleGroup$1 } from "@kitora/primitives/react";
import { VariantProps } from "class-variance-authority";
//#region src/toggle-group.d.ts
/** The group's own classes (the layout, the corners, the vertical layout). */
declare const toggleGroupClasses = "group/toggle-group flex w-fit flex-row items-center gap-[--spacing(var(--gap))] rounded-[var(--dk-toggle-group-radius,calc(var(--radius)*0.75))] data-[size=sm]:rounded-[min(var(--dk-toggle-group-radius-sm,calc(var(--radius)*0.75)),10px)] data-vertical:flex-col data-vertical:items-stretch";
/** Added on a group with no spacing (the segmented case): the language's track fill and inset. */
declare const toggleGroupTrackClasses = "bg-[color:var(--dk-toggle-track,transparent)] p-[var(--dk-toggle-track-inset,0px)]";
/** Each item's classes on top of `toggleVariants`: how the segments of a group with no spacing join. */
declare const toggleGroupItemClasses = "shrink-0 group-data-[spacing=0]/toggle-group:rounded-[var(--dk-toggle-segment-radius,0px)] group-data-[spacing=0]/toggle-group:px-2 focus:z-10 focus-visible:z-10 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-end]:pe-1.5 group-data-[spacing=0]/toggle-group:has-data-[icon=inline-start]:ps-1.5 group-data-horizontal/toggle-group:data-[spacing=0]:first:rounded-s-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))] group-data-vertical/toggle-group:data-[spacing=0]:first:rounded-t-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))] group-data-horizontal/toggle-group:data-[spacing=0]:last:rounded-e-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))] group-data-vertical/toggle-group:data-[spacing=0]:last:rounded-b-[var(--dk-toggle-end-radius,calc(var(--radius)*0.75))] group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:border-s-[length:var(--dk-toggle-seam,0px)] group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:border-t-[length:var(--dk-toggle-seam,0px)] group-data-horizontal/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-s group-data-vertical/toggle-group:data-[spacing=0]:data-[variant=outline]:first:border-t";
/** The item looks: the toggle's own two, plus the chip. */
type ToggleGroupVariant = VariantProps<typeof toggleVariants>["variant"] | "chip";
/**
 * A row (or column) of toggles. `orientation` drives the arrow keys (←/→
 * horizontal, ↑/↓ vertical) and the layout; the primitive writes
 * `aria-orientation` only when `role` allows it (the default role `group`
 * does not, and axe flags it).
 *
 * Every primitive prop passes through, including `disallowEmptySelection`: a press that would leave nothing
 * pressed is cancelled, so a single-choice group (an alignment, a view mode) always holds a value.
 */
declare function ToggleGroup({ className, variant, size, spacing: spacingProp, orientation, role, children, ...props }: ToggleGroup$1.Props & Omit<VariantProps<typeof toggleVariants>, "variant"> & {
  /** The items' look: `default`, `outline`, or `chip` (selectable pills with a check when pressed). */
  variant?: ToggleGroupVariant;
  /** The gap between items, in spacing units; 0 joins them into segments. Defaults to 2 for `chip`, 0 otherwise. */
  spacing?: number;
  /** The layout and the arrow-key axis. @default "horizontal" */
  orientation?: "horizontal" | "vertical";
}): import("react/jsx-runtime").JSX.Element;
/** One toggle in a `ToggleGroup`: it takes the group's look, size and spacing (a chip draws a check while pressed). */
declare function ToggleGroupItem({ className, children, variant, size, ...props }: Toggle.Props & Omit<VariantProps<typeof toggleVariants>, "variant"> & {
  /** The item's look when the group sets none: `default`, `outline` or `chip`. @default "default" */
  variant?: ToggleGroupVariant;
}): import("react/jsx-runtime").JSX.Element;
//#endregion
export { ToggleGroup, ToggleGroupItem, toggleGroupClasses, toggleGroupItemClasses, toggleGroupTrackClasses };