import { Button } from "./button.js";
import { Affix } from "./affix.js";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem } from "./dropdown-menu.js";
import * as React from "react";
//#region src/float-button.d.ts
/** A floating button's size: `xs` 32px, `sm` 40px, `default` 48px, `lg` 56px. */
export type FloatButtonSize = "xs" | "sm" | "default" | "lg";
export type FloatButtonProps = Omit<React.ComponentProps<typeof Button>, "size" | "variant" | "children" | "aria-label" | "asChild"> & Pick<React.ComponentProps<typeof Affix>, "position" | "offset" | "zIndex" | "withinPortal"> & {
  /** The icon. */
  readonly icon?: React.ReactNode;
  /** The accessible name, and the tooltip unless `tooltip={false}` (shown the app's way, `UIDefaultsProvider iconButton.name`). Required: an icon has no text. */
  readonly label: string;
  /** Text beside the icon: an extended floating button, named by this text. */
  readonly description?: React.ReactNode;
  /** A styled tooltip showing `label` (`true`, the default without `description` when the app keeps Kitora's tooltip), a node to show instead, or `false` for none. An app on `iconButton.name: "label"` shows none. */
  readonly tooltip?: React.ReactNode;
  /** The tooltip's side. @default toward the page: `inline-start` in an end corner, `inline-end` in a start corner (mirrored in right-to-left text) */
  readonly tooltipSide?: "top" | "bottom" | "inline-start" | "inline-end";
  /** `default`: the brand fill; `outline`: the surface with a border. @default "default" */
  readonly variant?: "default" | "outline";
  /** The outline: a circle, or a square with the button slot's own corner. @default "circle" */
  readonly shape?: "circle" | "square";
  /** `sm` 40px, `default` 48px, `lg` 56px (`xs` 32px, BackToTop's). @default "default" */
  readonly size?: FloatButtonSize;
  /** Draw it as a link to this URL. */
  readonly href?: string;
  /** A count, or `true` for a dot, on the button's top-end corner. */
  readonly badge?: number | boolean;
  /** What a screen reader hears for the badge ("3 unread"); without it a count is read as its number and a dot says nothing. */
  readonly badgeLabel?: string;
  /** Classes for the `Affix` around the button (`className` styles the button). */
  readonly affixClassName?: string;
};
/**
 * A floating action button in a viewport corner: an `Affix` holding a `Button`. `icon` and `label` (required, the accessible name
 * and tooltip); `description` makes it extended; `variant`, `shape`, `size`; `href` makes it a link; `badge` adds a count or a dot.
 * Takes the `Affix` placement props and every `Button` prop.
 */
declare function FloatButton({ icon, label, description, tooltip, tooltipSide, variant, shape, size, href, badge, badgeLabel, position, offset, zIndex, withinPortal, affixClassName, className, render, ...props }: FloatButtonProps): import("react/jsx-runtime").JSX.Element;
/** The way the actions run from the trigger. */
export type SpeedDialDirection = "up" | "down" | "start" | "end";
type SpeedDialProps = Pick<React.ComponentProps<typeof DropdownMenu>, "open" | "defaultOpen" | "onOpenChange" | "children" | "modal">;
/**
 * The dial's root: its open state, controlled (`open` + `onOpenChange`) or not (`defaultOpen`). Holds a `SpeedDialTrigger` and a
 * `SpeedDialContent` of `SpeedDialAction`s. Not modal by default: the page stays usable around an open dial.
 */
declare function SpeedDial({ open: openProp, defaultOpen, onOpenChange, modal, children }: SpeedDialProps): import("react/jsx-runtime").JSX.Element;
type SpeedDialTriggerProps = Omit<FloatButtonProps, "href" | "description" | "tooltip" | "tooltipSide" | "render"> & {
  /** The icon shown while the dial is open; without it the icon turns 45° (not under reduced motion). */
  readonly openIcon?: React.ReactNode;
};
/** The FloatButton that opens the dial: `icon`, `openIcon`, `label` (its name), and every FloatButton prop. */
declare function SpeedDialTrigger({ icon, openIcon, onKeyDown, ...props }: SpeedDialTriggerProps): import("react/jsx-runtime").JSX.Element;
type SpeedDialContentProps = Omit<React.ComponentProps<typeof DropdownMenuContent>, "side" | "align" | "arrow" | "backdrop" | "morph"> & {
  /** The way the actions run from the trigger, logical. @default "up" */
  readonly direction?: SpeedDialDirection;
};
/** The actions: a column or row with no surface, `direction` up (default), down, start or end from the trigger. */
declare function SpeedDialContent({ direction, sideOffset, className, onKeyDownCapture, ...props }: SpeedDialContentProps): import("react/jsx-runtime").JSX.Element;
type SpeedDialActionProps = Omit<React.ComponentProps<typeof DropdownMenuItem>, "children" | "inset" | "variant"> & {
  /** The action's icon. */
  readonly icon: React.ReactNode;
  /** Its name, read always; drawn beside it per `showLabel`. */
  readonly label: string;
  /** Draw the label beside the action (MUI's `tooltipOpen`). @default only on coarse pointers */
  readonly showLabel?: boolean;
};
/** One action: a round 40px menu item with an icon, named by `label`. `onClick` runs it; the dial then closes. */
declare function SpeedDialAction({ icon, label, showLabel, className, ...props }: SpeedDialActionProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export { FloatButton, SpeedDial, SpeedDialAction, type SpeedDialActionProps, SpeedDialContent, type SpeedDialContentProps, type SpeedDialProps, SpeedDialTrigger, type SpeedDialTriggerProps };