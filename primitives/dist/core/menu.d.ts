import { NavKey, NavMove, RovingOrientation, TextDirection } from "./roving/nav.js";
import { OpenChangeReason, OpenMethod } from "./open-change.js";
//#region src/core/menu.d.ts
/** What an item does when activated: run an action, toggle a checkbox, pick a radio. */
export declare const MENU_ITEM_KINDS: readonly ["item", "checkbox", "radio"];
/** One of `MENU_ITEM_KINDS`: an action item, a checkbox item or a radio item. */
export type MenuItemKind = (typeof MENU_ITEM_KINDS)[number];
/** The ARIA role of each item kind. */
export type MenuItemRole = "menuitem" | "menuitemcheckbox" | "menuitemradio";
/** The ARIA role for an item kind: `menuitem`, `menuitemcheckbox` or `menuitemradio`. */
export declare function menuItemRole(kind: MenuItemKind): MenuItemRole;
/**
 * Whether activating an item closes its menu (and every menu above it). An action closes; a checkbox or a radio
 * stays open so several can be set in one visit. `closeOnClick` overrides the default for any kind.
 */
export declare function closesOnActivate(kind: MenuItemKind, closeOnClick?: boolean): boolean;
/** How long the pointer rests on a submenu trigger before the submenu opens (Base UI's `delay`). */
export declare const MENU_SUBMENU_DELAY_MS = 100;
/** How long the pointer rests on a menu's own trigger (`openOnHover`) before the menu opens (Base UI's `delay`, 100 ms). */
export declare const MENU_TRIGGER_HOVER_DELAY_MS = 100;
/** A mouse press on the trigger released over an item this soon after opening does not activate it (a click, not a drag). */
export declare const MENU_MOUSEUP_DELAY_MS = 200;
/** A touch held this long on a context-menu trigger opens the menu; a right-button release before it never activates an item. */
export declare const CONTEXT_MENU_LONG_PRESS_MS = 500;
/** A touch that moves farther than this (px, either axis) is a scroll, not a long press. */
export declare const CONTEXT_MENU_TOUCH_SLOP = 10;
/** A release within this distance (px) of the point the context menu opened at is the opening gesture's own release. */
export declare const CONTEXT_MENU_RELEASE_SLOP = 1;
/** Where focus goes when a menu opens: an item at either end, the popup itself, or nowhere (it stays put). */
export type MenuFocusOnOpen = "first" | "last" | "popup" | "none";
/** What `menuFocusOnOpen` needs to decide where focus goes when a menu opens. */
export interface MenuOpenFacts {
  /** Why it opened. */
  readonly reason: OpenChangeReason | null;
  /** How: a keyboard click, a pointer, or nothing in particular (a controlled prop). */
  readonly method: OpenMethod | null;
  /** The arrow key that opened it from the trigger, when one did. */
  readonly key?: "ArrowDown" | "ArrowUp" | null;
  /** A submenu (opened from an item of another menu). */
  readonly nested?: boolean;
}
/**
 * Where focus lands on open. From the keyboard the first item is highlighted (ArrowUp on the trigger: the last); a
 * pointer focuses the popup and highlights nothing, so the next arrow key starts at an end; a submenu opened by hover
 * leaves focus on its trigger, so the pointer can keep moving through the parent menu; a menu a menubar opened because
 * focus walked onto its trigger highlights its first item.
 */
export declare function menuFocusOnOpen(facts: MenuOpenFacts): MenuFocusOnOpen;
/** The arrow key on a menu trigger that opens the menu, and which end it lands on (APG Menu Button). */
export declare function menuTriggerKey(event: NavKey, orientation?: RovingOrientation): "ArrowDown" | "ArrowUp" | null;
/** What a key does inside an open menu. `move` goes through the roving maths; the rest are menu rules. */
export type MenuKeyCommand = {
  readonly kind: "move";
  readonly move: NavMove;
} | {
  readonly kind: "open-submenu";
} | {
  readonly kind: "close-submenu";
} | {
  readonly kind: "activate";
  readonly key: "Enter" | "Space";
} |
/** A horizontal menubar's menu: walk to the neighbouring menu. */
{
  readonly kind: "edge";
  readonly step: -1 | 1;
} |
/** A vertical menubar's menu: the inline-start key closes it and focus returns to its trigger. */
{
  readonly kind: "close-menu";
};
/** What `menuKeyCommand` needs besides the key: the orientation, the text direction and where the menu sits. */
export interface MenuKeyContext {
  /** Default `vertical`: up and down move, the inline keys open and close submenus. */
  readonly orientation?: RovingOrientation;
  readonly dir?: TextDirection;
  /** The menu is a submenu: the inline-start key closes it. */
  readonly nested: boolean;
  /** The highlighted item opens a submenu: the inline-end key opens it. */
  readonly onSubmenuTrigger: boolean;
  /** The menu belongs to a horizontal menubar: an inline key that opens or closes nothing walks the bar. Same as `menubar: "horizontal"`. */
  readonly inMenubar?: boolean;
  /** The menu belongs to a menubar of this orientation. A horizontal bar is walked by the inline keys; in a vertical bar the inline-start key closes the menu. */
  readonly menubar?: "horizontal" | "vertical";
}
/**
 * The command for `event` in a menu, or null when the menu leaves the key alone (Tab, Escape and typed characters
 * are the layer's and the typeahead's). The inline keys follow the text direction: in RTL ← opens a submenu.
 * PageUp / PageDown do not move in a menu (Base UI's list navigation has no page jump).
 */
export declare function menuKeyCommand(event: NavKey, context: MenuKeyContext): MenuKeyCommand | null;
/** Options for `menuMoveIndex`: the item count, wrapping and which items are disabled. */
export interface MenuMoveOptions {
  readonly count: number;
  /** Wrap from the last item to the first. Default true (Base UI's `loopFocus`). */
  readonly loop?: boolean;
  readonly isDisabled?: (index: number) => boolean;
  /** Default `focusable`: a disabled item can be highlighted (Base UI); `skip` passes over it. */
  readonly disabled?: "skip" | "focusable";
}
/**
 * The index a move lands on from `current` (-1: nothing highlighted, the popup has focus), or null when it stays. From
 * nothing, `next` starts at the first item and `prev` at the last, as an arrow key in a pointer-opened menu does.
 */
export declare function menuMoveIndex(move: NavMove, current: number, options: MenuMoveOptions): number | null;
//#endregion