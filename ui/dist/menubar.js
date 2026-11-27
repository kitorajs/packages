"use client";
import { asChildProp, cn } from "./utils.js";
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuItemDescription, DropdownMenuLabel, DropdownMenuLinkItem, DropdownMenuPortal, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger } from "./dropdown-menu.js";
import { Menu, Menubar as Menubar$1 } from "@kitora/primitives/react";
import "react";
import { jsx } from "react/jsx-runtime";
//#region src/menubar.tsx
/**
* A bar of menus (APG Menubar): one tab stop, ←/→ along the bar (↑/↓ when `orientation="vertical"`), ↓ opens a menu on its first item and ←/→
* walk to the neighbouring menu while one is open; resting the pointer on another title opens its menu once any is open. Each menu is a
* `MenubarMenu` with a `MenubarTrigger` and a `MenubarContent`; the items, groups, separators and submenus are the dropdown menu's, under
* the same names with a `Menubar` prefix.
*/
function Menubar({ className, ...props }) {
	return /* @__PURE__ */ jsx(Menubar$1, {
		"data-slot": "menubar",
		className: cn("flex h-8 w-fit items-center gap-0.5 rounded-[var(--dk-menubar-radius,calc(var(--radius)*0.75))] border border-[color:var(--dk-menubar-edge,var(--border))] bg-[color:var(--dk-menubar-bg,var(--background))] p-[3px] data-[orientation=vertical]:h-auto data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch", className),
		...props
	});
}
/** One menu of the bar: its trigger and its content. */
function MenubarMenu(props) {
	return /* @__PURE__ */ jsx(DropdownMenu, {
		"data-slot": "menubar-menu",
		...props
	});
}
/** The title of a menu in the bar. `asChild` renders the child element as the title (like every other ui trigger), merged onto. */
function MenubarTrigger({ className, asChild, children, ...props }) {
	return /* @__PURE__ */ jsx(Menu.Trigger, {
		"data-slot": "menubar-trigger",
		className: cn("flex h-6 cursor-default items-center rounded-[var(--dk-menubar-item-radius,calc(var(--radius)*0.5))] px-2 text-sm font-[weight:var(--dk-menubar-weight,500)] outline-hidden select-none hover:bg-[color:var(--dk-menubar-hl-bg,var(--muted))] hover:text-[color:var(--dk-menubar-hl-fg,currentcolor)] focus-visible:bg-[color:var(--dk-menubar-hl-bg,var(--muted))] focus-visible:text-[color:var(--dk-menubar-hl-fg,currentcolor)] focus-visible:ring-2 focus-visible:ring-ring/40 data-popup-open:bg-[color:var(--dk-menubar-hl-bg,var(--muted))] data-popup-open:text-[color:var(--dk-menubar-hl-fg,currentcolor)] data-disabled:pointer-events-none data-disabled:opacity-50", className),
		...props,
		...asChildProp(asChild, children)
	});
}
/** A menu's popup, under its title. */
function MenubarContent({ className, align = "start", sideOffset = 8, alignOffset = -4, ...props }) {
	return /* @__PURE__ */ jsx(DropdownMenuContent, {
		"data-slot": "menubar-content",
		align,
		alignOffset,
		sideOffset,
		className: cn("w-auto min-w-36", className),
		...props
	});
}
/** Moves a menubar menu's popup to the end of the document (or into `container`); `DropdownMenuPortal`. */
const MenubarPortal = DropdownMenuPortal;
/** Groups related items of a menubar menu; `DropdownMenuGroup`. */
const MenubarGroup = DropdownMenuGroup;
/** A muted heading that names a group in a menubar menu; `DropdownMenuLabel`. */
const MenubarLabel = DropdownMenuLabel;
/** One action in a menubar menu; `DropdownMenuItem`. */
const MenubarItem = DropdownMenuItem;
/** A muted second line under a menubar item's label, read as its description; `DropdownMenuItemDescription`. */
const MenubarItemDescription = DropdownMenuItemDescription;
/** A link in a menubar menu; `DropdownMenuLinkItem`. */
const MenubarLinkItem = DropdownMenuLinkItem;
/** A menubar menu row that toggles on and off; `DropdownMenuCheckboxItem`. */
const MenubarCheckboxItem = DropdownMenuCheckboxItem;
/** A set of menubar radio items of which one is chosen; `DropdownMenuRadioGroup`. */
const MenubarRadioGroup = DropdownMenuRadioGroup;
/** One choice in a menubar radio group; `DropdownMenuRadioItem`. */
const MenubarRadioItem = DropdownMenuRadioItem;
/** A thin rule between items of a menubar menu; `DropdownMenuSeparator`. */
const MenubarSeparator = DropdownMenuSeparator;
/** A menubar row's keyboard shortcut hint; `DropdownMenuShortcut`. */
const MenubarShortcut = DropdownMenuShortcut;
/** A submenu inside a menubar menu; `DropdownMenuSub`. */
const MenubarSub = DropdownMenuSub;
/** The row that opens a submenu of a menubar menu; `DropdownMenuSubTrigger`. */
const MenubarSubTrigger = DropdownMenuSubTrigger;
/** The popup of a menubar submenu; `DropdownMenuSubContent`. */
const MenubarSubContent = DropdownMenuSubContent;
//#endregion
export { Menubar, MenubarCheckboxItem, MenubarContent, MenubarGroup, MenubarItem, MenubarItemDescription, MenubarLabel, MenubarLinkItem, MenubarMenu, MenubarPortal, MenubarRadioGroup, MenubarRadioItem, MenubarSeparator, MenubarShortcut, MenubarSub, MenubarSubContent, MenubarSubTrigger, MenubarTrigger };
