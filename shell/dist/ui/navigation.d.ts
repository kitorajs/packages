import { RenderShellLink } from "../react/link.js";
import "../react/index.js";
import { MouseEvent, ReactNode } from "react";
import { NavItem } from "@kitora/sidebar";
import { Breakpoint, SheetSide, SheetWidth } from "@kitora/overlay";
//#region src/ui/navigation.d.ts
/** Which drawing is on screen: the bar (`NavigationMenu`) or the menu button and its sheet. */
export type ShellNavigationLayout = "bar" | "sheet";
/** The parts of `ShellNavigationMenu` that `classNames` can style, in the bar and in the sheet. */
export type ShellNavigationPart = "root" | "list" | "link" | "trigger" | "panel" | "menuButton" | "sheetBody" | "sheetLink" | "section";
export interface ShellNavigationMenuProps<T> {
  /** The entries. An entry with `children` is a trigger with a panel in the bar and an accordion section in the sheet; one without is a link. */
  readonly items: readonly NavItem<T>[];
  /** The current path for the active entry (`aria-current="page"`); default the enclosing shell's location, else none. */
  readonly location?: string;
  /** Called when a link is clicked, in the bar or the sheet, with its item and the click event. */
  readonly onNavigate?: (item: NavItem<T>, event: MouseEvent<HTMLAnchorElement>) => void;
  /** Draws each link; default the shell's renderer (a plain `<a>`). */
  readonly renderLink?: RenderShellLink;
  /** The `<nav>` name in both layouts. @default "Main" */
  readonly label?: string;
  /** Below this breakpoint (`md` is 768 px) the menu collapses into the sheet. @default "md" */
  readonly collapseBelow?: Breakpoint;
  /** What the server (and hydration) renders before `matchMedia` is read (`sheet`: mobile first). @default "sheet" */
  readonly ssrLayout?: ShellNavigationLayout;
  /** Controlled sheet state (only meaningful in the sheet layout). */
  readonly open?: boolean;
  /** Whether the sheet starts open when uncontrolled. @default false */
  readonly defaultOpen?: boolean;
  /** Called when the sheet opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
  /** Controlled open sections of the sheet's accordion (entry ids). Default: the section holding the active link starts open. */
  readonly expanded?: readonly string[];
  /** The accordion's open sections when uncontrolled (entry ids); unset, the section holding the active link starts open. */
  readonly defaultExpanded?: readonly string[];
  /** Called when an accordion section opens or closes, with the ids of the open sections. */
  readonly onExpandedChange?: (expanded: string[]) => void;
  /** The menu button's accessible name. @default "Menu" */
  readonly menuLabel?: string;
  /** The sheet's title; default `label`. */
  readonly sheetTitle?: ReactNode;
  /** Logical side of the sheet (mirrors in RTL). @default "start" */
  readonly sheetSide?: SheetSide;
  /** The sheet's width (`sm` is 320 px). @default "sm" */
  readonly sheetWidth?: SheetWidth;
  /** Replaces the menu button's icon. */
  readonly icon?: ReactNode;
  /** Extra classes on the bar's `<nav>` or the menu button. */
  readonly className?: string;
  /** Extra classes per part. @default {} */
  readonly classNames?: Partial<Record<ShellNavigationPart, string>>;
}
/** The header's navigation: a `NavigationMenu` bar from `collapseBelow` up, a menu button opening a sheet of the same items (sections as an accordion) below it. */
export declare function ShellNavigationMenu<T>({ items, location, onNavigate, renderLink, label, collapseBelow, ssrLayout, open, defaultOpen, onOpenChange, expanded, defaultExpanded, onExpandedChange, menuLabel, sheetTitle, sheetSide, sheetWidth, icon, className, classNames }: ShellNavigationMenuProps<T>): import("react/jsx-runtime").JSX.Element;
//#endregion