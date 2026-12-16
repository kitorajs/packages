import { ActionItem } from "./types.js";
import { RowMenuClassNames } from "./row-action-content.js";
//#region src/actions/row-actions-menu.d.ts
export interface RowActionsMenuProps {
  /** The menu's items; confirm-style actions open a confirm dialog before they run. */
  actions: ActionItem[];
  /**
   * Menu alignment — left side of the row uses align="start".
   * @default "end"
   */
  align?: 'start' | 'end' | 'center';
  /**
   * Icon orientation; `horizontal` is the more-horizontal icon.
   * @default "horizontal"
   */
  iconOrientation?: 'horizontal' | 'vertical';
  /** Extra classes for the trigger button. */
  className?: string;
  /**
   * Accessible name of the trigger button.
   * @default "Row actions"
   */
  ariaLabel?: string;
  /**
   * Classes for the menu's parts: `content` the popup (pass a `max-w-*` to change its width limit, 24rem within the screen by default), `item`, `icon`,
   * `label`, `description`. `DataGrid`'s `rowMenuClassNames` passes the same to every row's menu; the nearest
   * `DataGridUIProvider rowMenuClassNames` applies under these, part by part.
   */
  classNames?: RowMenuClassNames;
}
/**
 * Ellipsis dropdown menu for a row. Confirm-style actions automatically
 * open `<ConfirmDialog>` before firing. Each label stays on one line: the menu grows to the longest one up to its width
 * limit (24rem, never wider than the screen), and a label past it is cut with an ellipsis, its whole text in a tooltip on hover
 * and on the item's keyboard highlight. When some items have an icon, the ones without keep its space so every label
 * starts at the same inset.
 */
export declare function RowActionsMenu({ actions, align, iconOrientation, className, ariaLabel, classNames: ownClassNames }: RowActionsMenuProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion