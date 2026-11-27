import { RenderShellLink } from "../react/link.js";
import { ScrollTarget } from "../react/hide-on-scroll.js";
import "../react/index.js";
import { ComponentProps, ReactNode } from "react";
//#region src/ui/bottom-nav.d.ts
/** Whether every item draws its label, or only the current one. */
export type BottomNavLabels = "always" | "active";
export interface BottomNavRootProps extends Omit<ComponentProps<"nav">, "children"> {
  /** The landmark's name. @default "Primary" */
  readonly "aria-label"?: string;
  /** `always` draws every label; `active` only the current item's (the others are still read). @default "always" */
  readonly labels?: BottomNavLabels;
  /** Whether the bar is slid out of view (hide on scroll); it comes back when this is false. @default false */
  readonly hidden?: boolean;
  /** The `BottomNav.Item`s. */
  readonly children: ReactNode;
}
/** The bar: a navigation landmark holding a list of `BottomNav.Item`s. */
declare function BottomNavRoot({ "aria-label": ariaLabel, labels, hidden, className, children, ref, ...props }: BottomNavRootProps): import("react/jsx-runtime").JSX.Element;
export interface BottomNavItemProps {
  /** Where the destination links to. */
  readonly href: string;
  /** The icon above the label. */
  readonly icon: ReactNode;
  /** The destination's name, drawn under the icon (or only read, per `labels`). */
  readonly label: string;
  /** A count, or `true` for a dot, on the icon. */
  readonly badge?: number | boolean;
  /** What a screen reader hears for the badge ("3 unread"). */
  readonly badgeLabel?: string;
  /** Whether this is the current destination (`aria-current="page"`). @default false */
  readonly active?: boolean;
  /** Draws the link; default the shell's renderer (a plain `<a>` outside a shell). */
  readonly renderLink?: RenderShellLink;
  /** Extra classes on the item. */
  readonly className?: string;
}
/**
 * One destination: an icon over a label, a link through the shell's link seam. Exactly 56 px tall (a 28 px icon pill, a 2 px gap, a
 * 16 px label line and 4 px above and below), so the bar is `BOTTOM_NAV_HEIGHT_PX` with its border and the main region's padding fits.
 */
declare function BottomNavItem({ href, icon, label, badge, badgeLabel, active, renderLink, className }: BottomNavItemProps): import("react/jsx-runtime").JSX.Element;
/** The bottom nav's parts. */
export declare const BottomNav: {
  readonly Root: typeof BottomNavRoot;
  readonly Item: typeof BottomNavItem;
};
/** One destination of `ShellBottomNav`. */
export interface ShellBottomNavItem {
  readonly id: string;
  readonly href: string;
  readonly icon: ReactNode;
  readonly label: string;
  readonly badge?: number | boolean;
  readonly badgeLabel?: string;
}
export interface ShellBottomNavProps {
  /** 3 to 5 destinations. */
  readonly items: readonly ShellBottomNavItem[];
  /** The current path; default the enclosing shell's location. */
  readonly location?: string;
  /** `always` draws every label, `active` only the current one (MUI's `showLabels`). @default "always" */
  readonly labels?: BottomNavLabels;
  /** Hide while scrolling down, show on scrolling up, at the end, or when focus enters it. @default false */
  readonly hideOnScroll?: boolean;
  /** What scrolls; default the shell's main region, else the window. */
  readonly scrollTarget?: () => ScrollTarget;
  /** Draws each link; default the shell's renderer (a plain `<a>` outside a shell). */
  readonly renderLink?: RenderShellLink;
  /** The landmark's name. @default "Primary" */
  readonly "aria-label"?: string;
  /** Extra classes on the bar. */
  readonly className?: string;
}
/** The preset: `BottomNav.Root` and an item per destination, the one matching `location` marked current. */
export declare function ShellBottomNav({ items, location, labels, hideOnScroll, scrollTarget, renderLink, "aria-label": ariaLabel, className }: ShellBottomNavProps): import("react/jsx-runtime").JSX.Element;
//#endregion
export {};