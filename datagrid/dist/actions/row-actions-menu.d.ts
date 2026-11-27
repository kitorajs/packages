import { ActionItem } from "./types.js";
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
}
/**
 * Ellipsis dropdown menu for a row. Confirm-style actions automatically
 * open `<ConfirmDialog>` before firing.
 */
export declare function RowActionsMenu({ actions, align, iconOrientation, className, ariaLabel }: RowActionsMenuProps): import("react/jsx-runtime").JSX.Element | null;
//#endregion