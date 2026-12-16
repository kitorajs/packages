import { ActionItem } from "./types.js";
import * as React from "react";
//#region src/actions/row-action-content.d.ts
/**
 * Classes for the parts of the row menu and the row's context menu: `content` the popup (its width limit, its padding),
 * `item` every item, `icon` an item's icon (and the empty space that lines up an item without one), `label` the label,
 * `description` the line under it.
 */
export interface RowMenuClassNames {
  content?: string;
  item?: string;
  icon?: string;
  label?: string;
  description?: string;
}
/**
 * The row menus' width limit: 24rem, never wider than the screen minus a 0.5rem gutter each side. Wider than a general
 * dropdown's 20rem, because row actions often name the record ("Move to the acme widgets archive"). A `max-w-*` in
 * `rowMenuClassNames.content` (on the grid, or on `DataGridUIProvider` for every grid inside it) replaces it.
 */
export declare const ROW_MENU_MAX_WIDTH_CLASS = "max-w-[min(24rem,calc(100vw-1rem))]";
/** The context menu popup's width: as wide as its longest item, at least 10rem, at most `ROW_MENU_MAX_WIDTH_CLASS`. */
export declare const ROW_CONTEXT_MENU_WIDTH_CLASS = "w-max min-w-40 max-w-[min(24rem,calc(100vw-1rem))]";
/**
 * The row menu classes a grid uses: the provider's (`DataGridUIProvider rowMenuClassNames`, app or region wide), then
 * the grid's own prop, part by part, so a grid's `content` replaces the provider's `content` and keeps its `item`.
 */
export declare function mergeRowMenuClassNames(provider: RowMenuClassNames | undefined, own: RowMenuClassNames | undefined): RowMenuClassNames | undefined;
/** Whether an action has a description line to draw. */
export declare function hasActionDescription(action: ActionItem): boolean;
/** Whether any action of a menu has an icon, so the ones without one keep its space. */
export declare function anyActionIcon(actions: readonly ActionItem[]): boolean;
/** The item's classes beyond its menu's own: one line high at least, taller (never overlapping) with a description. */
export declare function rowActionItemClass(described: boolean): string;
/**
 * The inside of one row action's item: icon (or its space), label and description. `description` renders the second line,
 * so the dropdown can use its own `DropdownMenuItemDescription` (which names itself in the item's `aria-describedby`).
 */
export declare function RowActionContent({ action, inset, classNames, description }: {
  /** The row action the item draws (its icon, label and description). */
  action: ActionItem;
  /** Keep an icon's space when the action has no icon (another item of the menu has one). */
  inset: boolean;
  /** Classes per part of the item. */
  classNames?: RowMenuClassNames;
  /** Draws the description line; called only when the action has one. */
  description: (content: React.ReactNode, className: string) => React.ReactNode;
}): import("react/jsx-runtime").JSX.Element;
//#endregion