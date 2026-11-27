import { DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuItemDescription, DropdownMenuLabel, DropdownMenuLinkItem, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "./dropdown-menu.js";
import { Menu, Menubar as Menubar$1 } from "@kitora/primitives/react";
import * as React from "react";
//#region src/menubar.d.ts
/**
 * A bar of menus (APG Menubar): one tab stop, ←/→ along the bar (↑/↓ when `orientation="vertical"`), ↓ opens a menu on its first item and ←/→
 * walk to the neighbouring menu while one is open; resting the pointer on another title opens its menu once any is open. Each menu is a
 * `MenubarMenu` with a `MenubarTrigger` and a `MenubarContent`; the items, groups, separators and submenus are the dropdown menu's, under
 * the same names with a `Menubar` prefix.
 */
declare function Menubar({ className, ...props }: Menubar$1.Props): import("react/jsx-runtime").JSX.Element;
/** One menu of the bar: its trigger and its content. */
declare function MenubarMenu<Payload = unknown>(props: Menu.Root.Props<Payload>): import("react/jsx-runtime").JSX.Element;
/** The title of a menu in the bar. `asChild` renders the child element as the title (like every other ui trigger), merged onto. */
declare function MenubarTrigger({ className, asChild, children, ...props }: Menu.Trigger.Props & {
  /** Whether the single child element renders in place of the part's own element, with the part's props merged onto it (the Radix-style spelling of `render`). */
  asChild?: boolean;
}): import("react/jsx-runtime").JSX.Element;
/** A menu's popup, under its title. */
declare function MenubarContent({ className, align, sideOffset, alignOffset, ...props }: React.ComponentProps<typeof DropdownMenuContent>): import("react/jsx-runtime").JSX.Element;
/** Moves a menubar menu's popup to the end of the document (or into `container`); `DropdownMenuPortal`. */
declare const MenubarPortal: typeof DropdownMenuPortal;
/** Groups related items of a menubar menu; `DropdownMenuGroup`. */
declare const MenubarGroup: typeof DropdownMenuGroup;
/** A muted heading that names a group in a menubar menu; `DropdownMenuLabel`. */
declare const MenubarLabel: typeof DropdownMenuLabel;
/** One action in a menubar menu; `DropdownMenuItem`. */
declare const MenubarItem: typeof DropdownMenuItem;
/** A muted second line under a menubar item's label, read as its description; `DropdownMenuItemDescription`. */
declare const MenubarItemDescription: typeof DropdownMenuItemDescription;
/** A link in a menubar menu; `DropdownMenuLinkItem`. */
declare const MenubarLinkItem: typeof DropdownMenuLinkItem;
/** A menubar menu row that toggles on and off; `DropdownMenuCheckboxItem`. */
declare const MenubarCheckboxItem: typeof DropdownMenuCheckboxItem;
/** A set of menubar radio items of which one is chosen; `DropdownMenuRadioGroup`. */
declare const MenubarRadioGroup: typeof DropdownMenuRadioGroup;
/** One choice in a menubar radio group; `DropdownMenuRadioItem`. */
declare const MenubarRadioItem: typeof DropdownMenuRadioItem;
/** A thin rule between items of a menubar menu; `DropdownMenuSeparator`. */
declare const MenubarSeparator: typeof DropdownMenuSeparator;
/** A menubar row's keyboard shortcut hint; `DropdownMenuShortcut`. */
declare const MenubarShortcut: typeof DropdownMenuShortcut;
/** A submenu inside a menubar menu; `DropdownMenuSub`. */
declare const MenubarSub: typeof DropdownMenuSub;
/** The row that opens a submenu of a menubar menu; `DropdownMenuSubTrigger`. */
declare const MenubarSubTrigger: typeof DropdownMenuSubTrigger;
/** The popup of a menubar submenu; `DropdownMenuSubContent`. */
declare const MenubarSubContent: typeof DropdownMenuSubContent;
//#endregion
export { Menubar, MenubarCheckboxItem, MenubarContent, MenubarGroup, MenubarItem, MenubarItemDescription, MenubarLabel, MenubarLinkItem, MenubarMenu, MenubarPortal, MenubarRadioGroup, MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger };