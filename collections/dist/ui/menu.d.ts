import { CollectionNode } from "../core/model.js";
import { PopupPlacement } from "../core/placement.js";
import { MenuItemKind } from "../core/menu.js";
import "../core/index.js";
import { DisplayItem } from "./parts.js";
import { KeyboardEvent, MouseEvent, ReactElement, ReactNode, Ref } from "react";
//#region src/ui/menu.d.ts
/** What a menu item does when activated: the menu model's item kinds. */
export declare const MENU_ITEM_TYPES: readonly ["item", "checkbox", "radio"];
/** What a menu item does when activated: a plain action, a checkbox or a radio. */
export type MenuItemType = MenuItemKind;
/** One menu entry; `children` make it a submenu. */
export interface MenuItem extends DisplayItem<MenuItem> {
  /** What the item does when activated. @default "item" */
  readonly type?: MenuItemType;
  /** For `checkbox` and `radio` items (`aria-checked`). */
  readonly checked?: boolean;
  /** Whether to draw the item in the destructive colour (Delete, Sign out). */
  readonly danger?: boolean;
  /** Called when the item is activated (before the menu's `onAction`). */
  readonly onSelect?: () => void;
  /** Whether the menu stays open after activating (default: true for checkbox and radio items, false otherwise). */
  readonly keepOpen?: boolean;
}
/** Why a menu closed (focus goes back to the trigger for every reason but `outside`). */
export declare const MENU_CLOSE_REASONS: readonly ["select", "escape", "tab", "outside", "left", "edge"];
/** Why a menu closed: `select`, `escape`, `tab`, `outside`, `left` or `edge`. */
export type MenuCloseReason = (typeof MENU_CLOSE_REASONS)[number];
/** The props a menu trigger element receives (merged with its own). */
export interface MenuTriggerProps {
  /** Ref to the trigger element. */
  readonly ref?: Ref<HTMLElement>;
  /** The trigger's id. */
  readonly id?: string;
  /** Opens or closes the menu on a click. */
  readonly onClick?: (event: MouseEvent<HTMLElement>) => void;
  /** Opens the menu from the keyboard (↓, Enter, Space). */
  readonly onKeyDown?: (event: KeyboardEvent<HTMLElement>) => void;
  /** Tells assistive tech the element opens a menu. */
  readonly "aria-haspopup"?: "menu";
  /** Whether the menu is open. */
  readonly "aria-expanded"?: boolean;
  /** The open menu's id. */
  readonly "aria-controls"?: string;
}
export interface MenuProps {
  /** The button that opens the menu; it gets `aria-haspopup`, `aria-expanded` and the key handling. */
  readonly trigger: ReactElement<MenuTriggerProps>;
  /** The entries, sections and submenus of the menu. */
  readonly items: readonly CollectionNode<MenuItem>[];
  /** Called when an item is activated, with the item. */
  readonly onAction?: (item: MenuItem) => void;
  /** Where the menu opens against the trigger. @default "bottom-start" */
  readonly placement?: PopupPlacement;
  /** Controlled open state; leave undefined to let the menu keep its own. */
  readonly open?: boolean;
  /** Called when the menu opens or closes, with the new state. */
  readonly onOpenChange?: (open: boolean) => void;
}
/** A menu button (APG): see the file header. */
export declare function Menu({ trigger, items, onAction, placement, open, onOpenChange }: MenuProps): import("react/jsx-runtime").JSX.Element;
export interface ContextMenuProps {
  /** The entries, sections and submenus of the menu. */
  readonly items: readonly CollectionNode<MenuItem>[];
  /** Called when an item is activated, with the item. */
  readonly onAction?: (item: MenuItem) => void;
  /** Called before opening with the element that was right-clicked; return different items per target. */
  readonly itemsFor?: (target: Element) => readonly CollectionNode<MenuItem>[];
  /** Accessible name of the menu; default a localised "Context menu". */
  readonly label?: string;
  /** Class names for the wrapper around the region. */
  readonly className?: string;
  /** The region the menu opens over. */
  readonly children: ReactNode;
}
/** A region with a context menu: right-click, Shift+F10 or the Menu key on anything focused inside it. */
export declare function ContextMenu({ items, itemsFor, onAction, label: labelProp, className, children }: ContextMenuProps): import("react/jsx-runtime").JSX.Element;
/** One top-level menu of a menubar. */
export interface MenubarMenu {
  /** Unique id of the menu. */
  readonly id: string;
  /** The menu's title on the bar. */
  readonly label: string;
  /** The entries, sections and submenus of the menu. */
  readonly items: readonly CollectionNode<MenuItem>[];
  /** Whether the menu's title is disabled. */
  readonly disabled?: boolean;
}
export interface MenubarProps {
  /** The top-level menus, left to right. */
  readonly menus: readonly MenubarMenu[];
  /** Called when an item in any menu is activated, with the item. */
  readonly onAction?: (item: MenuItem) => void;
  /** Accessible name of the menubar. */
  readonly "aria-label": string;
  /** Class names for the bar. */
  readonly className?: string;
}
/** A menubar (APG): ←/→ across the bar (and across open menus), ↓/Enter/Space open, hover switches while one is open. */
export declare function Menubar({ menus, onAction, className, ...aria }: MenubarProps): import("react/jsx-runtime").JSX.Element;
//#endregion